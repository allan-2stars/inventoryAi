M1: Project Setup & Database (1 hour)

    Initialize Next.js 14+ with TypeScript & Tailwind

    Install dependencies (pg, bcrypt, iron-session, sharp, jsbarcode, react-cropper, swr)

    Set up PostgreSQL with pgvector extension

    Create database schema (items, images, auth, recovery tables)

    Configure environment variables (.env.local)

    Create database connection pool

    Test database connection

M2: Authentication System (1.5 hours)

    Create password hashing utilities (bcrypt)

    Generate 12-word BIP39 recovery key

    Set up iron-session management

    Build setup API (first-run: create password + recovery key)

    Build login/logout API

    Build recovery API (reset password via recovery key)

    Build change password API

    Create middleware to protect routes

    Build setup page (password + confirm recovery key)

    Build login page

    Build recovery page

    Add session timer component (1-hour timeout)

M3: Core CRUD (Create, Read) (2 hours)

    Create TypeScript types (item, image, api)

    Implement database queries (create, read, list, categories)

    Build numeric barcode generator (timestamp + random digits)

    Create embedding utilities (placeholder for M7)

    Build POST /api/items (create with barcode)

    Build GET /api/items (list with basic search)

    Build GET /api/items/[id] (detail)

    Build GET /api/categories (distinct values)

    Create ItemForm component (all fields + category dropdown + tags input)

    Create ItemCard component (grid display)

    Build items list page (responsive grid)

    Build item detail page

    Build new item page

    Create useItems hook (SWR)

    Create useDebounce hook

M4: Barcode System (1 hour)

    Create BarcodeDisplay component (SVG via jsbarcode)

    Add barcode to item detail page

    Build GET /api/items/barcode/[code] (lookup endpoint)

    Add global barcode scanner listener (keyboard buffer + Enter detection)

    Implement print label functionality

    Test with USB barcode scanner

M5: Photo Upload & Management (2 hours)

    Build POST /api/upload (receive + crop + Sharp processing)
5
        Resize to max 1024x768

        Generate 320x520 preview

        Save to local filesystem

    Build GET /api/images/[itemId]/[filename] (serve images)

    Create ImageCropper component (react-cropper, resizable frame)

    Create ImageUploader component (drag & drop, max 5 images, thumbnails)

    Integrate uploader into ItemForm

    Create ImageGallery component (thumbnails, enlarge modal)

    Integrate gallery into item detail page

    Add edit image functionality (add/remove/reorder)

M6: Update & Delete (with Undo) (1.5 hours)

    Build edit page (pre-filled ItemForm)

    Build PUT /api/items/[id] (update allowed fields only)

    Build DELETE /api/items/[id] (soft delete with 8-second undo window)

        In-memory Map for pending deletions

        Set timeout for permanent delete

    Build POST /api/items/[id]/restore

    Create DeleteUndoToast component (countdown timer + Undo button)

    Add delete button to detail page (modal confirmation + toast)

    Update item list to exclude deleted items (WHERE deleted_at IS NULL)

M7: Search (Local + AI) (2 hours)

    Update GET /api/items with advanced local search (ILIKE across fields)

    Build OpenRouter client (unified chat + embeddings)

    Create embedding generation (call OpenRouter, 1536 dimensions)

    Create search parser (DeepSeek extracts filters from natural language)

    Build POST /api/ai-search (parse query + vector similarity + fallback)

    Create SearchBar component (debounced local search, no submit button)

    Add "AI Search" button (separate, triggers AI search)

    Integrate SearchBar into items list page

    Add loading indicators and fallback notices

    Create script to regenerate embeddings for existing items

M8: Export & Settings (1 hour)

    Build POST /api/export (CSV + JSON formats)

        Support includeDeleted flag

        Support date range filters

        Generate downloadable image URLs

    Create ExportForm component (format selector, options, download button)

    Create ChangePasswordForm component (verify current + new password)

    Build settings page (tabs for export, password change)

    Create backup script (pg_dump with timestamp)

    Add cron job instructions to README

M9: Deployment & Testing (1 hour)

    Run production build test (npm run build)

    Install and configure Cloudflare Tunnel

    Set up tunnel as system service (auto-start)

    Configure PostgreSQL for production

    Set production environment variables

    Run full acceptance testing

    Create user documentation (deployment steps)

    Final security review (session cookies, SQL injection, image validation)

    Deploy to custom domain with HTTPS
