**Version 1.0** | Last Updated: January 2026

---

## Table of Contents

1. Overview
    
2. Who Is This For
    
3. What Problem It Solves
    
4. Core Features
    
5. User Experience Walkthrough
    
6. Technical Requirements (Simplified)
    
7. Security & Privacy
    
8. What's NOT Included (v1)
    
9. Future Possibilities
    

---

## Overview

**The AI Inventory System** is a web application that helps small business owners and home organizers track their physical items (products, tools, supplies, boxes, etc.).

**Key capabilities:**

- Store item details (name, location, quantity, photos, tags, notes)
    
- Generate printable barcodes you can stick on boxes
    
- Scan barcodes to instantly see what's inside a box
    
- Search using AI – just type naturally like "find all gardening tools in the garage"
    
- Access from anywhere via your own website (e.g., `inventory.yourbusiness.com`)
    

**Single user, simple setup** – You and only you have access. Password protected with a recovery key (no email required).

---

## Who Is This For

|User Type|Typical Use Case|
|---|---|
|**Small business owner**|Inventory of products, raw materials, finished goods, supplies|
|**Home organizer**|Track holiday decorations, tools, seasonal clothing, sports equipment, boxes in storage|
|**Garage/workshop owner**|Know exactly which box contains which tool or part|
|**Collector**|Organize collections (books, vinyl records, trading cards) with photos and locations|

**Not designed for:** Large warehouses, multiple employees, real-time POS systems, or enterprise ERP needs.

---

## What Problem It Solves

**Without this system:**

- "Where did I put the box with Christmas lights?"
    
- "Do I have extra USB cables or did I throw them out?"
    
- "I bought the same tool twice because I forgot I already had it"
    
- "Which box in the storage unit has my winter boots?"
    

**With this system:**

1. Every box/item gets a **barcode label** you print and stick on it
    
2. Scan the barcode → instantly see everything inside
    
3. Take **photos** of contents so you don't need to open boxes
    
4. Ask in plain English: _"Show me all power tools under $50"_
    
5. Know **exactly where** each item lives (shelf, drawer, room, storage unit)
    

---

## Core Features

### 1. Item Records (CRUD)

**Create** – Add a new item with:

- Name (required, e.g., "Bosch Cordless Drill")
    
- Location (e.g., "Garage, Shelf B2")
    
- Description (any details)
    
- SKU (optional, your product code)
    
- Quantity (how many, default 1)
    
- Tags (e.g., "power tools", "bosch", "cordless")
    
- Category (e.g., "Tools", "Electronics", "Holiday")
    
- Note (anything else)
    
- Up to 5 photos
    
- Creation date (automatic)
    

**Read/View** – See all items in a grid or list. Click any item to see full details, enlarge photos, see barcode.

**Update/Edit** – Change any field except barcode, ID, creation date, and last modified date.

**Delete** – Remove an item with an "undo" option for 8 seconds. After 8 seconds, it's permanently marked as deleted (but can be included in exports if you choose).

### 2. Barcode System

**How it works:**

1. When you create an item, the system automatically generates a unique **numeric barcode** (like `202601151234567`)
    
2. You click "Print Barcode" – a label prints with the barcode
    
3. Stick the label on the physical box
    
4. Later, scan that barcode with any USB barcode scanner (acts like a keyboard)
    
5. The web app instantly opens that item's record
    

**No special hardware needed** – Any $20 USB barcode scanner works.

### 3. Photo Management

- **Upload up to 5 photos** per item
    
- **Crop before uploading** – You can resize the frame to focus on what matters (e.g., just the label, not the whole box)
    
- **Automatic resizing** – Photos are automatically resized to max 1024x768 pixels (horizontal orientation)
    
- **Preview size** – 320x520 pixels for fast loading in lists
    
- **Enlarge on click** – Click any thumbnail to see the full-size image
    

### 4. Search (Two Ways)

**Way 1: Instant Local Search (Default)**

- Just start typing – no button to click
    
- Searches across: name, SKU, barcode, location, tags, category
    
- Results update as you type (300ms delay to avoid slowing you down)
    
- Example: type "drill" → all items with "drill" in name, description, or tags appear
    

**Way 2: AI Search (Click button)**

- Click the **"✨ AI Search"** button
    
- Type naturally: _"Show me items added last month that are low on quantity"_
    
- Or: _"Find all boxes in the garage that contain cables"_
    
- Or: _"What tools do I have under $50?"_
    
- The AI understands your intent and finds relevant items
    
- If AI is temporarily unavailable, it falls back to regular search
    

### 5. Export Data

You can export your entire inventory anytime:

|Format|Uses|
|---|---|
|**CSV**|Open in Excel, Google Sheets, or import into another system|
|**JSON**|For developers or backup purposes|

**Export options:**

- Include or exclude deleted items
    
- Filter by date range (e.g., items added last month)
    
- Includes downloadable image URLs (so you can retrieve all photos)
    

### 6. Categories

- Categories are **not pre-defined** – you create what you need
    
- Type a new category when adding an item
    
- Previously used categories appear in a dropdown for quick selection
    
- No separate "manage categories" page needed for v1
    

### 7. Quantity Tracking

- Each item has a **quantity** field (default 1)
    
- Use increment/decrement buttons to adjust quickly
    
- Good for: "I have 3 red paint cans" not just "red paint"
    

---

## User Experience Walkthrough

### First Time Setup (5 minutes)

1. You open your inventory website (e.g., `inventory.myhome.com`)
    
2. System detects no account exists → shows setup screen
    
3. You create a **password**
    
4. System generates a **12-word recovery key** (looks like: `apple zebra moon chair digital ...`)
    
5. **Important:** You must write this down on paper and store it safely. The system shows it only once.
    
6. You type "I HAVE SAVED IT" to confirm
    
7. Setup complete → you're logged in
    

### Daily Use Flow

**Adding a new item (2 minutes):**

1. Click "Add Item"
    
2. Fill in name, location, quantity, tags, etc.
    
3. Upload up to 5 photos (crop each one)
    
4. Click Save
    
5. System automatically:
    
    - Generates a barcode
        
    - Shows the barcode on screen
        
    - You click "Print Label"
        
    - Stick label on the physical box
        

**Finding an item (5 seconds):**

- **Option A:** Type name in search bar → results appear instantly
    
- **Option B:** Scan barcode on box → item opens automatically
    
- **Option C:** Click "AI Search" → ask a question in plain English
    

**Updating an item:**

- Find the item → click "Edit" → change any field → Save
    

**Deleting an item:**

- Click "Delete" → confirm → you have 8 seconds to click "Undo" if you changed your mind
    
- After 8 seconds, item is deleted (but still in database with a flag)
    

### Settings & Maintenance

**Password change:** Settings → Change Password (requires current password)

**Recovery:** If you forget password → click "Lost password?" → enter the 12-word recovery key → create new password

**Manual export:** Settings → Export → choose CSV or JSON, options → Download

**Auto backup:** System automatically backs up the entire database weekly (you don't need to do anything)

---

## Technical Requirements (Simplified)

### For You (the owner)

|Requirement|What You Need|
|---|---|
|**Domain**|Purchase any domain (e.g., `inventory.yourname.com`)|
|**Hosting**|A small VPS ($5-10/month) OR a local computer (Raspberry Pi, old laptop)|
|**Cloudflare account**|Free account for the tunnel|
|**Barcode scanner**|Any USB scanner ($20-50)|
|**Printer**|Any printer to print barcode labels (regular paper + tape works, or adhesive labels)|
|**OpenRouter API key**|~$5-10 for thousands of AI searches (or less)|

### How It's Built (for developers)

|Component|Choice|Why|
|---|---|---|
|Frontend|Next.js|Fast, modern, good for images & search|
|Database|PostgreSQL + pgvector|Stores items + enables AI similarity search|
|AI|DeepSeek via OpenRouter|Cheap, good quality, can swap to other models|
|Authentication|Password + recovery key|No email needed, simple|
|Deployment|Cloudflare Tunnel|Secure, no open ports on your network|
|Images|Local file system (v1)|Simple, can upgrade to Cloudflare R2 later|

---

## Security & Privacy

### Authentication

- **Single user only** – You and only you
    
- **Password** – Only you know it
    
- **Recovery key** – 12 random words stored ONLY by you (system doesn't keep plaintext)
    
- **Session timeout** – Automatically logs you out after 1 hour of inactivity
    

### Data Storage

- All data stored in your own PostgreSQL database
    
- Images stored on your server (not sent to third parties except AI API calls)
    
- Backups stay on your server (or you download them)
    

### AI Privacy

- When you use AI Search, your query is sent to OpenRouter/DeepSeek
    
- Item details are NOT sent unless you use AI Search (local search keeps everything on your server)
    
- You can choose to never use AI Search and just use local search
    

### Network Security

- Cloudflare Tunnel: no need to open ports on your router
    
- HTTPS automatically (via Cloudflare)
    
- Your inventory is NOT exposed to public internet except through the tunnel
    

---

## What's NOT Included (v1)

These features are deliberately left out of the first version to keep it simple and get it working quickly:

|Feature|Reason|
|---|---|
|Multiple users|You're the only user; adding users = roles, permissions, sharing|
|Mobile app|Web app works on phone browser (responsive design)|
|Barcode printing in bulk|v1 prints one label at a time|
|Automatic tag suggestions|You type your own tags|
|Webhooks / Zapier|No third-party integrations|
|Barcode scanning via phone camera|Requires native app; use USB scanner instead|
|Offline mode|Requires internet for AI search; local search works offline? Partial – but not guaranteed|
|Email notifications|No email setup needed for v1|

---

## Future Possibilities (v2 ideas)

If you love v1, here's what could come next:

1. **Multi-user support** – Share with family or employees
    
2. **Mobile camera barcode scanning** – Use phone camera instead of USB scanner
    
3. **Low stock alerts** – Email/text when quantity below threshold
    
4. **Bulk import** – Upload CSV to add many items at once
    
5. **Label printing (multiple)** – Print 20 barcodes on one sheet
    
6. **Location heatmap** – Visual map of where items are stored
    
7. **AI auto-tagging** – AI suggests tags based on description
    
8. **Public sharing** – Share a read-only link of specific items
    
9. **Barcode scanner app** – Dedicated mobile app (iOS/Android)
    
10. **Integration with e-commerce** – Sync with Shopify, WooCommerce
    

---

## Success Checklist (v1 Launch)

Before you consider v1 complete, ensure:

- You can add an item with 5 photos
    
- Barcode generates and prints
    
- Barcode scanner opens the correct item
    
- Typing search works (no button needed)
    
- AI Search understands natural language ("show me low quantity items")
    
- You can edit all fields except barcode/id/dates
    
- Delete has 8-second undo
    
- Export CSV includes all fields + image URLs
    
- Export JSON works
    
- Password recovery with 12-word key works
    
- Session expires after 1 hour idle
    
- You can access from your custom domain via Cloudflare Tunnel
    

---

## Estimated Setup Time

|Task|Time|
|---|---|
|Buy domain & set up Cloudflare|15 minutes|
|Rent VPS or setup local server|30 minutes|
|Install software (Node, Postgres)|20 minutes|
|Deploy the app|10 minutes|
|Configure Cloudflare Tunnel|15 minutes|
|First run setup (create password, save recovery key)|5 minutes|
|**Total**|**~1.5 hours**|

---

## Cost Estimate (Monthly)

|Item|Cost|
|---|---|
|VPS (lowest tier: Hetzner, DigitalOcean)|$5-10|
|Domain (after first year)|$1-2|
|OpenRouter API (AI searches)|$0-5 (only if you use AI Search)|
|Cloudflare Tunnel|Free|
|PostgreSQL (if using Neon or Supabase free tier)|Free|
|**Total monthly**|**~$6-15**|

**One-time costs:** Barcode scanner ($20-50), Printer (if you don't have one)

---

## Questions? Clarifications?

This PRD is a living document. If something is unclear or you want to change a feature, discuss with your developer before implementation.

**Ready to build?** The technical version of this PRD is available for developers with database schemas, API endpoints, and folder structure.