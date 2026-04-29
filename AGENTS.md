# FULL CONTEXT: Build AI Inventory System

You are an expert Next.js developer. Build a complete, production-ready inventory management system following the PRD below.

## TECH STACK (strict)

- Next.js 14+ (App Router)
- TypeScript
- Functional React components only
- Tailwind CSS
- PostgreSQL + pgvector extension
- OpenRouter API (for DeepSeek AI)
- iron-session for auth
- bcrypt for password hashing
- Sharp for image processing (server-side)
- react-cropper for client-side image cropping
- jsbarcode or bwip-js for barcode generation

## PROJECT STRUCTURE (exactly as below)

src/  
├── app/  
│ ├── layout.tsx  
│ ├── page.tsx (redirects to /items if logged in, else login)  
│ ├── items/  
│ │ ├── page.tsx (list + live search)  
│ │ ├── [id]/page.tsx (detail view)  
│ │ ├── new/page.tsx (create form)  
│ │ └── edit/[id]/page.tsx (edit form)  
│ ├── settings/page.tsx  
│ ├── recovery/page.tsx  
│ └── api/ (all routes below)  
├── components/ (all UI components)  
├── lib/ (db, ai, auth, storage, utils)  
├── types/ (TypeScript interfaces)  
├── hooks/ (custom React hooks)  
└── middleware.ts (auth protection)

text

## DATABASE SCHEMA (run this exactly)

```sql
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    location TEXT,
    description TEXT,
    sku TEXT UNIQUE,
    barcode TEXT UNIQUE NOT NULL,
    tags TEXT[] DEFAULT '{}',
    category TEXT,
    note TEXT,
    quantity INTEGER DEFAULT 1 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    embedding VECTOR(1536)
);
CREATE INDEX idx_items_barcode ON items(barcode) WHERE deleted_at IS NULL;
CREATE INDEX idx_items_embedding ON items USING ivfflat (embedding vector_cosine_ops);
CREATE TABLE images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    stored_path TEXT NOT NULL,
    width INTEGER,
    height INTEGER,
    position INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE auth (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE recovery (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    key_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## ENVIRONMENT VARIABLES (.env.local)

```env

DATABASE_URL="postgresql://postgres:password@localhost:5432/inventory"
OPENROUTER_API_KEY="sk-xxx"
AI_MODEL="deepseek/deepseek-chat"
EMBEDDING_MODEL="deepseek/deepseek-embed"
SESSION_SECRET="at-least-32-character-random-string"
SESSION_TIMEOUT_SECONDS=3600
STORAGE_TYPE="local"
UPLOAD_DIR="./public/uploads"
MAX_IMAGES_PER_ITEM=5
MAX_IMAGE_WIDTH=1024
MAX_IMAGE_HEIGHT=768
PREVIEW_WIDTH=320
PREVIEW_HEIGHT=520
APP_URL="http://localhost:3000"
```

## CRITICAL BEHAVIOR RULES (MUST IMPLEMENT)

### 1. Authentication (single user)

- First run: No user exists → redirect to setup page (create password, generate recovery key)
- Recovery key: 12 BIP39 words, show ONCE, force user to type "I HAVE SAVED IT"
- Login: Password only, sets iron-session cookie
- Session timeout: 1 hour inactivity (touch on every API call)
-
- Use TypeScript everywhere

- No unnecessary dependencies

### 2. Search (two modes)

- **Local search (default):** NO button. Debounced 300ms. Search as user types across: name, sku, barcode, location, tags, category.
- **AI Search:** Separate "✨ AI Search" button. Calls `/api/ai-search` with natural language query. If AI fails → fallback to local search. Show banner when fallback used.

### 3. Delete workflow (CRITICAL)

- User clicks Delete → modal: "Confirm delete? Undo available for 8 seconds"
- Click Confirm → item moves to "pending delete" state
- Show toast with "Undo" button + 8-second countdown
- If Undo clicked → restore immediately
- If timer expires → set `deleted_at = NOW()`

### 4. Images (max 5 per item)

- Upload: Client-side crop & resize using react-cropper
- Goal: User drags/resize frame → final stored image max 1024x768 (horizontal)
- Preview size: 320x520 (generate on server with Sharp, store or serve dynamically)
- Enlarge: Click thumbnail → modal with full 1024x768 image

### 5. Barcode

- Numeric only (e.g., "202601151234567" = YYYYMMDD + 7 random digits)
- Generate on item creation, check uniqueness
- Display as SVG or Canvas (jsbarcode)
- Scanner input: Listen for keyboard events, when barcode + Enter detected, redirect to `/items/[barcode]`

### 6. Quantity field

- Number input with increment/decrement buttons
- Default 1, cannot be negative

### 7. Category dropdown

- Query `SELECT DISTINCT category FROM items WHERE category IS NOT NULL ORDER BY category`

- Use **datalist** or combobox: user can select existing OR type new category

### 8. Export (Settings page)

- Options: Format (CSV or JSON), Include deleted (checkbox), Date range (optional)
- Generate downloadable file with Content-Disposition header
- Include downloadable image URLs: `{APP_URL}/api/images/{itemId}/{filename}`

### 9. Edit restrictions

- Read-only fields: barcode, id, created_at, updated_at
- Editable: name, location, description, sku, tags, category, note, quantity, photos (add/remove, max 5 total)

## API ENDPOINTS TO IMPLEMENT

### Authentication

- POST `/api/auth/login` - { password }
- POST `/api/auth/logout`
- GET `/api/auth/session`
- POST `/api/auth/setup` - { password } (first run only, returns recovery key)
- POST `/api/auth/recovery` - { recoveryKey, newPassword }
- POST `/api/auth/change-password` - { currentPassword, newPassword }

### Items

- GET `/api/items` - query: search (string), mode (local|ai), limit, offset
- GET `/api/items/barcode/[code]` - returns item
- POST `/api/items` - creates item + generates barcode + embedding
- GET `/api/items/[id]` - returns item + images
- PUT `/api/items/[id]` - updates (partial allowed)
- DELETE `/api/items/[id]` - soft delete with undo window (returns undoUntil timestamp)
- POST `/api/items/[id]/restore` - restores soft-deleted item

### AI Search

- POST `/api/ai-search` - { query } → returns { items, explanation, fallbackUsed }

### Images

- POST `/api/upload` - multipart/form-data with crop data (x, y, width, height), returns image metadata
- GET `/api/images/[itemId]/[filename]` - serves image file

### Export

- POST `/api/export` - { format, includeDeleted, dateFrom, dateTo } → returns file

### Categories

- GET `/api/categories` - returns { categories: string[] }

## MIDDLEWARE (protect routes)

```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const session = request.cookies.get('session');
  const isLoginPage = request.nextUrl.pathname === '/';
  const isRecoveryPage = request.nextUrl.pathname === '/recovery';
  const isSetupPage = request.nextUrl.pathname === '/setup';
  const isApiAuthRoute = request.nextUrl.pathname.startsWith('/api/auth');

  // Allow public access to login, recovery, setup, and auth API
  if (isLoginPage || isRecoveryPage || isSetupPage || isApiAuthRoute) {
    return NextResponse.next();
  }

  // Check session for all other routes
  if (!session) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}
```

## LLM INTEGRATION (OpenRouter)

### Embedding generation (on create/update)

```typescript
async function generateEmbedding(text: string): Promise<number[]> {
  const response = await fetch('https://openrouter.ai/api/v1/embeddings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` },
    body: JSON.stringify({
      model: process.env.EMBEDDING_MODEL,
      input: text,
    }),
  });
  return response.data[0].embedding;
}
```

### AI Search (natural language query)

```typescript
async function aiSearch(userQuery: string) {
  // Step 1: Use LLM to understand query and extract filters
  const llmResponse = await fetch(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` },
      body: JSON.stringify({
        model: process.env.AI_MODEL,
        messages: [
          {
            role: 'system',
            content:
              'Extract search filters from query. Return JSON: { filters: { name?, location?, category?, tags?, minQuantity?, maxQuantity? }, searchText, isSemantic }',
          },
          {
            role: 'user',
            content: userQuery,
          },
        ],
      }),
    },
  );

  // Step 2: Generate embedding for semantic search
  const embedding = await generateEmbedding(userQuery);

  // Step 3: PostgreSQL query with pgvector
  const query = `
    SELECT *, embedding <-> $1 as distance
    FROM items
    WHERE deleted_at IS NULL
      AND ($2::text IS NULL OR name ILIKE $2)
      AND ($3::text IS NULL OR category = $3)
    ORDER BY distance
    LIMIT 20
  `;

  // Step 4: If no results or AI fails, fallback to local search
}
```

## IMPORTANT IMPLEMENTATION NOTES

1. **No external UI libraries** - Use Tailwind CSS only (no shadcn, MUI, etc.)
2. **Toast notifications** - Implement simple toast component (no react-hot-toast dependency if possible, but allowed if needed)
3. **Image processing** - Use Sharp on server, react-cropper on client
4. **Barcode rendering** - Use jsbarcode (client-side) or bwip-js (server-side)
5. **Debounce** - Implement custom useDebounce hook (300ms)
6. **Undo delete** - Store pending deletions in memory (Map with setTimeout), not database until expired
7. **Session touch** - On every authenticated API call, refresh session expiry
8. **Error handling** - All API routes must return proper HTTP status codes and error messages
9. **TypeScript** - No `any` types. Define interfaces in `/types/`
10. **Responsive** - Mobile-friendly grid layout (1-2-3 columns based on screen size)

## FIRST RUN SETUP FLOW

1. Check if auth table has any row
2. If empty → redirect to `/setup`
3. Setup page: user enters password → system generates 12-word recovery key
4. Display recovery key prominently with warning: "Store safely. Cannot recover without it."
5. Force user to type "I HAVE SAVED IT" in confirmation field
6. Hash and store password + recovery key
7. Redirect to /items

## GENERATION REQUEST

Generate the complete, working Next.js application with all files. Start from database schema, then API routes, then components, then pages. Use the exact folder structure specified. Include all necessary package.json dependencies. Make it ready to run after `npm install` and `npm run dev`.

text

---

## How to Use This Prompt

| Tool               | Instructions                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------- |
| **Cursor**         | Create new folder → Copy `prompt.md` → Open Cursor Composer (Cmd+K) → Paste entire prompt → Generate |
| **Windsurf**       | New project → Cascade → Paste prompt → Execute                                                       |
| **Aider**          | `aider --message "$(cat prompt.md)"`                                                                 |
| **Claude/ChatGPT** | Copy prompt → Ask "Generate complete code" → Paste responses into files                              |
| **DeepSeek Coder** | Same as above (full context fits in 128k token window)                                               |

## After Generation (Next Steps)

1. **Run setup:**

```bash
npm install
createdb inventory
psql -d inventory -f schema.sql
npm run dev

2. **Configure Cloudflare Tunnel:**


bash

cloudflared tunnel --url http://localhost:3000

3. **Set up domain:** Point `inventory.yourdomain.com` to Cloudflare Tunnel

```
