M1: Project Setup & Database (1 hour)
Goal

Initialize Next.js project, configure PostgreSQL with pgvector, create database schema.
Tasks

    1.1 Create Next.js project with TypeScript & Tailwind

bash

npx create-next-app@latest inventory-ai --typescript --tailwind --app
cd inventory-ai

    1.2 Install dependencies

bash

npm install pg bcrypt iron-session sharp jsbarcode bwip-js react-cropper swr
npm install -D @types/bcrypt @types/pg @types/node

    1.3 Set up PostgreSQL locally

bash

brew install postgresql pgvector # macOS

# or: docker run -d --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 pgvector/pgvector:pg16

    1.4 Create database and run schema

bash

createdb inventory_ai
psql -d inventory_ai -f src/lib/db/schema.sql

    1.5 Configure environment variables (.env.local)

    1.6 Create database connection pool (src/lib/db/pool.ts)

    1.7 Test database connection

Success Criteria

    npm run dev starts without errors

    Database connection successful

    Tables created (items, images, auth, recovery)

    pgvector extension enabled

LLM Prompt for M1
text

Generate the following files for Inventory AI M1:

1. src/lib/db/pool.ts - PostgreSQL connection pool
2. src/lib/db/schema.sql - Complete schema from PRD
3. src/lib/db/queries.ts - Basic CRUD queries (create, read, update, delete placeholders)
4. .env.local template
5. next.config.js (with image domain config for local uploads)
6. package.json with all dependencies listed

M2: Authentication System (1.5 hours)
Goal

Single-user password authentication with recovery key, session management.
Tasks

    2.1 Create password hashing utilities (src/lib/auth/password.ts)

        hash(password) → hash + salt

        verify(password, hash, salt) → boolean

    2.2 Create recovery key utilities (src/lib/auth/recovery.ts)

        generateRecoveryKey() → 12 BIP39 words

        hashKey(key) → hash + salt

    2.3 Create session management (src/lib/auth/session.ts)

        iron-session configuration

        getSession(), saveSession(), destroySession()

    2.4 Create setup API (src/app/api/auth/setup/route.ts)

        Check if auth table empty

        Create password hash + recovery key hash

        Return recovery key (ONCE)

        Force confirmation "I HAVE SAVED IT"

    2.5 Create login API (src/app/api/auth/login/route.ts)

        Verify password

        Create session cookie

    2.6 Create logout API (src/app/api/auth/logout/route.ts)

    2.7 Create recovery API (src/app/api/auth/recovery/route.ts)

        Verify recovery key

        Allow password reset

    2.8 Create change password API (src/app/api/auth/change-password/route.ts)

    2.9 Create middleware (src/middleware.ts)

        Protect /items, /settings, /api routes (except /api/auth)

    2.10 Create setup page (src/app/setup/page.tsx)

        Form: password, confirm password

        Display recovery key (12 words)

        Confirmation input: "I HAVE SAVED IT"

        Redirect to /items on success

    2.11 Create login page (src/app/page.tsx)

        Simple password form

        Link to recovery page

    2.12 Create recovery page (src/app/recovery/page.tsx)

        Recovery key input (12 words)

        New password form

        Redirect to login on success

    2.13 Add session timer component (src/components/layout/SessionTimer.tsx)

        1-hour countdown

        Refresh token every 50 min

Success Criteria

    First run → redirect to /setup

    Password + recovery key created

    Recovery key shown once, requires typing confirmation

    Login with correct password → redirect to /items

    Login with wrong password → error message

    Recovery key can reset password

    Session expires after 1 hour

    Logout button destroys session

LLM Prompt for M2
text

Generate authentication system files for Inventory AI:

- src/lib/auth/password.ts (bcrypt wrapper)
- src/lib/auth/recovery.ts (BIP39 generation)
- src/lib/auth/session.ts (iron-session config)
- src/middleware.ts (route protection)
- src/app/api/auth/setup/route.ts
- src/app/api/auth/login/route.ts
- src/app/api/auth/logout/route.ts
- src/app/api/auth/recovery/route.ts
- src/app/api/auth/change-password/route.ts
- src/app/api/auth/session/route.ts
- src/app/setup/page.tsx
- src/app/page.tsx (login)
- src/app/recovery/page.tsx
- src/components/layout/SessionTimer.tsx
- src/components/layout/Navbar.tsx
- src/app/layout.tsx (with Navbar and SessionTimer)

M3: Core CRUD (Create, Read) (2 hours)
Goal

Add items, view list, view detail page.
Tasks

    3.1 Create types (src/types/item.ts, src/types/image.ts, src/types/api.ts)

    3.2 Implement database queries (src/lib/db/queries.ts)

        createItem(data) → item

        getItems(filters, pagination) → items[]

        getItemById(id) → item + images

        getCategories() → string[] (DISTINCT)

    3.3 Create barcode generator (src/lib/barcode/generator.ts)

        generateNumericBarcode() → timestamp + random digits

        validateUniqueness()

    3.4 Create embedding utilities (src/lib/ai/embeddings.ts)

        generateEmbedding(text) → vector

        (Mock in M3, implement in M7)

    3.5 Create POST /api/items route

        Validate input

        Generate barcode

        Generate embedding (placeholder)

        Save to PostgreSQL

        Return item

    3.6 Create GET /api/items route

        Support search param (local search - simple ILIKE)

        Support pagination (limit, offset)

        Return items + total count

    3.7 Create GET /api/items/[id] route

        Return item + images

    3.8 Create GET /api/categories route

        Return DISTINCT categories from items

    3.9 Create item form component (src/components/items/ItemForm.tsx)

        All fields: name, location, description, SKU, tags, category, note, quantity

        Category dropdown + type new

        Tags input (comma-separated or chips)

    3.10 Create item card component (src/components/items/ItemCard.tsx)

        Display name, location, quantity, first image thumbnail

        Link to detail page

    3.11 Create item list page (src/app/items/page.tsx)

        Fetch and display items in responsive grid

        Basic search input (no AI yet)

    3.12 Create item detail page (src/app/items/[id]/page.tsx)

        Display all fields, images (thumbnails)

        Link to edit, delete buttons

    3.13 Create new item page (src/app/items/new/page.tsx)

        Use ItemForm component

        On submit → POST /api/items → redirect to detail

Success Criteria

    Can create item with all fields

    Barcode auto-generated (numeric, unique)

    Item appears in list

    Category dropdown populated from existing items

    Can type new category not in dropdown

    Item detail page shows all data

    Basic search works (matches name, SKU, barcode)

LLM Prompt for M3
text

Generate core CRUD files for Inventory AI M3:

- src/types/item.ts, image.ts, api.ts
- src/lib/db/queries.ts (all CRUD queries)
- src/lib/barcode/generator.ts
- src/app/api/items/route.ts (GET, POST)
- src/app/api/items/[id]/route.ts (GET)
- src/app/api/categories/route.ts
- src/components/items/ItemForm.tsx
- src/components/items/ItemCard.tsx
- src/app/items/page.tsx
- src/app/items/[id]/page.tsx
- src/app/items/new/page.tsx
- src/hooks/useItems.ts (SWR hook)
- src/hooks/useDebounce.ts

M4: Barcode System (1 hour)
Goal

Display barcode, print labels, handle scanner input.
Tasks

    4.1 Create barcode display component (src/components/items/BarcodeDisplay.tsx)

        Use jsbarcode to render SVG

        Show numeric value below barcode

        "Print Label" button

    4.2 Add barcode to item detail page

        Render BarcodeDisplay component

    4.3 Create barcode lookup API (src/app/api/items/barcode/[code]/route.ts)

        GET: find item by barcode → redirect or return JSON

    4.4 Add scanner listener (global)

        In layout or item list: listen for keyboard events

        Buffering: accumulate digits, detect Enter key

        When barcode complete → fetch /api/items/barcode/[code]

        Redirect to item detail

    4.5 Add "Print Barcode" functionality

        Open print dialog with barcode SVG

        Optional: label template (2x1 inch)

    4.6 Test with USB barcode scanner

        Scanner should type digits + Enter

Success Criteria

    Barcode displayed as SVG on item detail

    Print button opens print dialog with barcode

    USB scanner input redirects to correct item

    Scanner works from any page

LLM Prompt for M4
text

Generate barcode system for Inventory AI M4:

- src/components/items/BarcodeDisplay.tsx
- src/app/api/items/barcode/[code]/route.ts
- src/hooks/useBarcodeScanner.ts
- Add scanner listener to src/app/layout.tsx
- Print label CSS for 2x1 inch labels

M5: Photo Upload & Management (2 hours)
Goal

Upload up to 5 photos, crop/resize, preview, enlarge.
Tasks

    5.1 Create image upload API (src/app/api/upload/route.ts)

        Receive file + crop data (x, y, width, height)

        Process with Sharp: crop, resize to max 1024x768

        Generate preview: resize to 320x520

        Save to local filesystem (public/uploads/items/{itemId}/)

        Save metadata to images table

    5.2 Create image serving API (src/app/api/images/[itemId]/[filename]/route.ts)

        Serve file from filesystem

        Set correct Content-Type

    5.3 Create image cropper component (src/components/ui/ImageCropper.tsx)

        Use react-cropper

        Resizable frame

        Output crop data (x, y, width, height)

    5.4 Create image uploader component (src/components/items/ImageUploader.tsx)

        Drag & drop or click to upload

        Max 5 images per item

        Show thumbnails

        Each thumbnail: enlarge, delete, reorder

        Integration with cropper

    5.5 Integrate ImageUploader into ItemForm

    5.6 Create image gallery component (src/components/items/ImageGallery.tsx)

        Grid display of thumbnails (320x520 preview)

        Click to enlarge modal

        Full-size image (1024x768) in modal

    5.7 Integrate ImageGallery into item detail page

    5.8 Add edit image functionality (add/remove/reorder)

        PUT /api/items/[id]/images (batch update)

Success Criteria

    Can upload up to 5 images per item

    Client-side crop works before upload

    Images automatically resized to 1024x768 max

    Preview size is 320x520

    Click thumbnail → modal with full-size image

    Can delete/reorder images in edit mode

LLM Prompt for M5
text

Generate photo management system for Inventory AI M5:

- src/app/api/upload/route.ts (Sharp processing)
- src/app/api/images/[itemId]/[filename]/route.ts
- src/components/ui/ImageCropper.tsx
- src/components/items/ImageUploader.tsx
- src/components/items/ImageGallery.tsx
- src/lib/storage/interface.ts and local.ts
- src/lib/utils/imageProcessor.ts
- Update src/app/api/items/[id]/route.ts (PUT with image management)

M6: Update & Delete (with Undo) (1.5 hours)
Goal

Edit items, delete with 8-second undo toast.
Tasks

    6.1 Create edit page (src/app/items/edit/[id]/page.tsx)

        Fetch item data

        Use ItemForm (pre-filled)

        On submit → PUT /api/items/[id]

    6.2 Create PUT /api/items/[id] route

        Update allowed fields (NOT barcode, id, created_at, updated_at)

        Regenerate embedding if name/description/category/tags/note changed

        Update updated_at automatically

    6.3 Create DELETE /api/items/[id] route (soft delete with undo)

        Accept ?permanent=false (default)

        Return { success: true, undoUntil: timestamp }

        Use in-memory Map to track pending deletions

        Set timeout for 8 seconds, then set deleted_at = NOW()

    6.4 Create restore API (src/app/api/items/[id]/restore/route.ts)

        Remove from pending map

        Set deleted_at = NULL

    6.5 Create delete undo toast component (src/components/items/DeleteUndoToast.tsx)

        Countdown timer (8 seconds)

        "Undo" button

        Auto-dismiss after countdown or undo

    6.6 Integrate delete button on item detail page

        Click Delete → confirmation modal

        On confirm → call DELETE API

        Show DeleteUndoToast

        If undo → call restore API

        If timeout → redirect to /items

    6.7 Update item list to exclude deleted items (WHERE deleted_at IS NULL)

Success Criteria

    Can edit all allowed fields

    Barcode, ID, created_at, updated_at read-only in edit form

    Delete shows confirmation modal

    Toast appears with 8-second countdown

    Undo within 8 seconds restores item

    After 8 seconds, item disappears from list

    Deleted items excluded from search

LLM Prompt for M6
text

Generate update & delete system for Inventory AI M6:

- src/app/items/edit/[id]/page.tsx
- src/app/api/items/[id]/route.ts (PUT, DELETE)
- src/app/api/items/[id]/restore/route.ts
- src/components/items/DeleteUndoToast.tsx
- Update src/components/items/ItemDetail.tsx (or detail page) with delete button
- src/lib/utils/pendingDeletes.ts (Map with timeouts)

M7: Search (Local + AI) (2 hours)
Goal

Live local search (no button) + AI search button with natural language.
Tasks

    7.1 Update GET /api/items to support advanced local search

        Search across: name, sku, barcode, location, tags, category

        Use ILIKE with OR conditions on non-array fields

        Use tags @> ARRAY[query] if query matches a tag

    7.2 Create AI search API (src/app/api/ai-search/route.ts)

        Accept { query: string }

        Call OpenRouter to parse query (extract filters, intent)

        Generate embedding of query

        Run pgvector similarity search

        Combine with extracted SQL filters

        Fallback to local search if AI fails

    7.3 Create embedding generation (src/lib/ai/embeddings.ts - full implementation)

        Call OpenRouter embeddings endpoint

        Batch if multiple items

    7.4 Create search parser (src/lib/ai/searchParser.ts)

        Prompt DeepSeek to extract filters from natural language

        Return structured filters: { name?, location?, category?, tags[], minQuantity?, maxQuantity?, searchText, isSemantic }

    7.5 Create OpenRouter client (src/lib/ai/openrouter.ts)

        Unified API for chat and embeddings

        Error handling, timeout, retry logic

    7.6 Create search bar component (src/components/items/SearchBar.tsx)

        Input field with debounced (300ms) local search

        No submit button for local search

        Separate "✨ AI Search" button

        Loading indicator for AI search

    7.7 Create AI search results component or integrate into item list

        On AI search, show results

        Display "AI-powered results" badge

        Show fallback notice if AI unavailable

    7.8 Update item list page to use SearchBar

        Real-time local search updates

        AI search replaces results

    7.9 Add trigger to regenerate embeddings for existing items (one-time script)

        scripts/generate-embeddings.ts

Success Criteria

    Typing (300ms debounce) shows local search results

    No search button needed for local search

    "✨ AI Search" button triggers AI search

    Natural language query: "show me low quantity items in garage" works

    AI fallback to local search when API fails

    Embeddings generated on create/update

LLM Prompt for M7
text

Generate search system for Inventory AI M7:

- Update src/app/api/items/route.ts (advanced local search)
- src/app/api/ai-search/route.ts
- src/lib/ai/openrouter.ts
- src/lib/ai/embeddings.ts
- src/lib/ai/searchParser.ts
- src/components/items/SearchBar.tsx
- Update src/app/items/page.tsx (integrate SearchBar)
- scripts/generate-embeddings.ts
- Update src/lib/db/queries.ts with vector search functions

M8: Export & Settings (1 hour)
Goal

Export data (CSV/JSON), change password, manual backup.
Tasks

    8.1 Create export API (src/app/api/export/route.ts)

        Accept { format: 'csv'|'json', includeDeleted: boolean, dateFrom?, dateTo? }

        Query items with filters

        Generate image URLs (using APP_URL)

        Convert to CSV/JSON

        Set Content-Disposition header to force download

    8.2 Create export form component (src/components/settings/ExportForm.tsx)

        Format selector (CSV/JSON)

        Checkbox: include deleted items

        Date range picker (optional)

        Download button

    8.3 Create password change component (src/components/settings/ChangePasswordForm.tsx)

        Current password verification

        New password + confirmation

    8.4 Create settings page (src/app/settings/page.tsx)

        Tab or sections: Export, Change Password, Recovery Key (show existing? maybe not)

        Danger zone: Reset everything? (future)

    8.5 Add backup script (scripts/backup.sh)

        pg_dump to timestamped file

        Optionally upload to R2 (future)

    8.6 Add cron job suggestion to README

        Weekly backup automation

Success Criteria

    Can export CSV with all items

    CSV includes image URLs

    Can export JSON with same data

    Include/exclude deleted items works

    Date range filter works

    Can change password (requires current password)

    Backup script runs manually

LLM Prompt for M8
text

Generate export & settings system for Inventory AI M8:

- src/app/api/export/route.ts
- src/components/settings/ExportForm.tsx
- src/components/settings/ChangePasswordForm.tsx
- src/app/settings/page.tsx
- scripts/backup.sh
- src/lib/utils/exportFormatter.ts

M9: Deployment & Testing (1 hour)
Goal

Deploy via Cloudflare Tunnel, final testing, documentation.
Tasks

    9.1 Production build test

bash

npm run build
npm run start

    9.2 Install and configure Cloudflare Tunnel

bash

brew install cloudflared
cloudflared tunnel login
cloudflared tunnel create inventory-ai
cloudflared tunnel route dns inventory-ai inventory.yourdomain.com

    9.3 Create tunnel config file (~/.cloudflared/config.yml)

yaml

tunnel: inventory-ai
credentials-file: /path/to/creds.json
ingress:

- hostname: inventory.yourdomain.com
  service: http://localhost:3000
- service: http_status:404

  9.4 Set up systemd service (Linux) or launchd (macOS) to keep tunnel running

  9.5 Configure PostgreSQL for production

      Set up persistent volume

      Enable backups

  9.6 Set environment variables on production server

  9.7 Run acceptance tests (from acceptance_criteria.md)

  9.8 Create user documentation (README.md with deployment steps)

  9.9 Final security review

      Session cookie flags

      SQL injection prevention

      Image upload validation

Success Criteria

    App accessible from custom domain

    HTTPS working

    All features functional in production

    Backup script scheduled

    Recovery key stored safely by user

    Can successfully scan barcode in production

LLM Prompt for M9
text

Generate deployment documentation for Inventory AI M9:

- Update README.md with Cloudflare Tunnel setup steps
- Create scripts/start-tunnel.sh
- Create systemd service template (inventory-ai-tunnel.service)
- Create deployment checklist
- Finalize acceptance_criteria.md with real test cases

Progress Tracking Template

Copy this table to track your progress:
Milestone Status Start Date End Date Notes
M1 ⬜ Not Started
M2 ⬜ Not Started
M3 ⬜ Not Started
M4 ⬜ Not Started
M5 ⬜ Not Started
M6 ⬜ Not Started
M7 ⬜ Not Started
M8 ⬜ Not Started
M9 ⬜ Not Started

Legend: ⬜ Not Started | 🟡 In Progress | ✅ Complete | ❌ Blocked
Critical Success Factors

    Follow the order - Each milestone builds on previous ones

    Test each milestone before moving to next

    Use the LLM prompts - They're optimized for your tech stack

    Commit to git after each working feature

    Keep recovery key safe during testing (store in password manager + paper)

If You Get Stuck
Problem Solution
LLM generates wrong code Regenerate with more context or break task into smaller pieces
Database connection fails Check DATABASE_URL, PostgreSQL running, pgvector installed
Session not working Verify SESSION_SECRET (min 32 chars), cookie settings
Images not displaying Check file permissions on ./public/uploads, path in database
AI search fails Verify OPENROUTER_API_KEY, check OpenRouter status page
Ready to Start

When you're ready, open your AI coding agent and provide:

    This execution plan

    The PRD (docs/PRD_v1.md)

    The DESIGN.md file

    The AGENT.md file

Then say: "Let's start with Milestone 1"

The AI will generate the first set of files. Good luck with Inventory AI! 🚀
