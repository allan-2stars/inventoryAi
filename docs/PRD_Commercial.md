In /workspace/inventory-ai, convert the current Inventory AI project into a lightweight Shopify-like commerce MVP while preserving the existing Inventory AI visual style.

Project direction:
- This should become a simple online store for a small business.
- Keep the current dark, modern, card-based Inventory AI UI style.
- Do not copy Shopify complexity.
- Build a simpler commerce system:
  - Admin manages products and orders.
  - Public users browse products.
  - Users add products to cart.
  - Users checkout and pay.
  - Admin can view orders.
  - Customer buying history must be preserved.

Current constraints:
- You are running inside Hermes Docker.
- Only inspect and edit files under /workspace/inventory-ai.
- Do not run Docker commands.
- After changes, tell me exact Pi host commands to run.
- Keep Docker-first workflow.
- Make minimal but clean architecture changes.
- Avoid unnecessary rewrites if existing code can be reused.

Confirmed MVP requirements:
1. Single store for now, but keep architecture extendable.
2. Primary currency is AUD.
3. Product images are stored in a local Docker volume for now.
4. Admin login uses email + password for now.
5. Guest checkout is supported.
6. Customer membership/account system should be reserved for later.
7. Customer buying history is required.
8. Stripe Checkout should be the first payment provider.
9. PayPal, WeChat Pay, and Alipay should be reserved for future extension, but do not fully implement them now.
10. Fixed shipping fee should be supported or clearly reserved.
11. Coupon support should be reserved in schema/API/UI placeholders, but full coupon engine can be staged if too large.
12. Email promotion/newsletter should be reserved.
13. No product variants for now.
14. No product reviews for now.
15. Out-of-stock products:
    - Can still be added to cart.
    - Must NOT be allowed to proceed to payment.
    - Cart and checkout must block payment if any item is out of stock.
    - User should be able to leave email to get notified when stock is back.

Target high-level modules:
- Public Storefront
- Product Detail
- Cart
- Checkout
- Admin Product Management
- Admin Order Management
- Customer Order Lookup / Buying History
- Stock Notification Signup
- Payment Provider Abstraction

Data model requirements:

Product:
- id
- name
- slug
- sku
- shortDescription
- description
- priceCents
- currency default AUD
- stockQuantity
- category
- tags
- images
- status: draft | active | archived
- isFeatured
- productType: physical | digital
- createdAt
- updatedAt

ProductImage:
- id
- productId
- url
- altText
- sortOrder
- createdAt

Cart:
- MVP can use browser localStorage.
- Server must never trust cart prices.
- Server must recalculate prices from DB during checkout.

Order:
- id
- orderNumber
- customerEmail
- customerName
- customerPhone optional
- shippingAddress
- items JSON or normalized order_items table
- subtotalCents
- shippingFeeCents
- discountCents
- totalCents
- currency default AUD
- paymentProvider: stripe | paypal | wechat_pay | alipay
- paymentStatus: pending | paid | failed | refunded | cancelled
- fulfillmentStatus: unfulfilled | processing | shipped | completed | cancelled
- stripeCheckoutSessionId optional
- stripePaymentIntentId optional
- createdAt
- updatedAt

OrderItem:
- id
- orderId
- productId
- productNameSnapshot
- skuSnapshot
- priceCentsSnapshot
- quantity
- imageUrlSnapshot
- createdAt

StockNotification:
- id
- productId
- email
- status: pending | notified | cancelled
- createdAt
- notifiedAt optional

Coupon placeholder:
- id
- code
- type: percentage | fixed
- value
- minOrderAmountCents optional
- usageLimit optional
- usedCount
- startsAt optional
- expiresAt optional
- isActive
- createdAt

NewsletterSubscriber:
- id
- email
- marketingConsent
- source
- createdAt

Customer / Membership placeholder:
- id
- email
- name
- oauthProvider optional
- oauthProviderId optional
- passwordHash optional
- createdAt
- updatedAt

StoreSettings:
- id
- storeName
- currency default AUD
- fixedShippingFeeCents
- paymentProviderConfig references only non-secret metadata
- createdAt
- updatedAt

Security requirements:
- Admin routes and admin APIs require authentication.
- Admin product/order write actions must be server-side protected.
- Do not trust client-side price, quantity, stock, discount, or payment status.
- Checkout server must recalculate subtotal/total from DB.
- Checkout server must block if any cart item has stockQuantity <= 0.
- Stripe webhook is the source of truth for marking order as paid.
- Payment success redirect alone must not mark order paid.
- Secrets must come from environment variables.
- Do not commit secrets.
- Uploaded images must validate file type and size.
- Public users must not access admin APIs.
- Prevent path traversal in local image uploads.

Payment requirements:
- Implement Stripe Checkout first if feasible.
- Add a payment provider abstraction so PayPal, WeChat Pay, and Alipay can be added later.
- Required env variables should be documented:
  - STRIPE_SECRET_KEY
  - STRIPE_WEBHOOK_SECRET
  - NEXT_PUBLIC_APP_URL or APP_URL
- Stripe Checkout flow:
  1. Customer clicks checkout.
  2. Server validates cart.
  3. Server creates pending order.
  4. Server creates Stripe Checkout Session using server-calculated prices.
  5. Customer pays on Stripe hosted page.
  6. Stripe webhook confirms payment.
  7. Order is marked paid.
  8. Inventory is reduced only after payment is confirmed, or use a clear safe strategy.
- If Stripe env vars are missing, UI should show payment not configured instead of crashing.

Out-of-stock behavior:
- Product card should show Out of stock if stockQuantity <= 0.
- Product detail can allow Add to Cart even if out of stock.
- Cart should show warning for out-of-stock items.
- Checkout button must be disabled if cart contains out-of-stock items.
- Server checkout API must also reject checkout if out-of-stock item exists.
- Provide Notify Me form for out-of-stock products:
  - product detail
  - cart item warning area
- Store email in StockNotification.

Customer buying history:
- Guest checkout order records must preserve customer email.
- Add an order lookup page:
  - route: /orders/lookup
  - user can enter email + order number
  - show order summary if matched
- Prepare architecture so future member accounts can link historical guest orders by email.
- Admin order list should show customer email, order total, payment status, fulfillment status, created date.

UI requirements:
- Preserve Inventory AI current visual style:
  - dark theme
  - left sidebar
  - top/header actions
  - rounded cards
  - subtle borders
  - blue/purple accent buttons
  - clean modals
- Public storefront:
  - product grid
  - search
  - category filters
  - cart button in header
  - product cards with image, name, price, stock status, Add to Cart
- Product detail:
  - modal or page, whichever fits current structure better
  - images
  - name
  - price
  - description
  - stock status
  - quantity selector
  - Add to Cart
  - Notify Me if out of stock
- Cart:
  - list items
  - quantity update
  - remove item
  - subtotal
  - shipping fee placeholder/fixed fee
  - total
  - checkout button
  - blocked checkout state for out-of-stock items
- Admin:
  - product CRUD
  - image upload
  - status draft/active/archived
  - stock quantity
  - order list
  - order detail
  - fulfillment status update
- Settings:
  - store name
  - currency AUD
  - fixed shipping fee
  - payment provider status placeholder
  - newsletter/coupon placeholders if not fully implemented

Routes suggestion:
- /                       public storefront
- /product/[slug]         product detail page, optional if not using modal
- /cart                   shopping cart
- /checkout               checkout page
- /checkout/success       payment success page
- /checkout/cancel        payment cancel page
- /orders/lookup          customer order lookup
- /admin                  admin dashboard
- /admin/products         admin product list
- /admin/products/new     admin create product
- /admin/products/[id]    admin edit product
- /admin/orders           admin order list
- /admin/orders/[id]      admin order detail
- /admin/settings         store settings

API suggestion:
- GET /api/products
- GET /api/products/[slug]
- POST /api/admin/products
- PATCH /api/admin/products/[id]
- DELETE /api/admin/products/[id]
- POST /api/admin/products/[id]/images
- GET /api/admin/orders
- GET /api/admin/orders/[id]
- PATCH /api/admin/orders/[id]
- POST /api/checkout/create-session
- POST /api/webhooks/stripe
- POST /api/stock-notifications
- POST /api/newsletter/subscribe
- POST /api/orders/lookup

Implementation approach:
1. First inspect the existing project structure:
   - package.json
   - docker-compose.yml
   - database layer
   - auth setup
   - existing item/inventory models
   - existing UI components
2. Decide whether to migrate existing Item model into Product or add Product alongside Item.
3. Prefer a clean Product-based model if this is becoming a commerce app.
4. Preserve reusable UI components from current Inventory AI.
5. Implement in small safe steps.
6. Add clear TODO comments for features intentionally reserved:
   - PayPal
   - WeChat Pay
   - Alipay
   - full coupon engine
   - email promotion campaigns
   - customer OAuth/magic-link membership
   - product variants
   - reviews

Expected output after your work:
1. Files changed.
2. DB/schema/migration changes.
3. Environment variables required.
4. What is implemented now.
5. What is reserved for later.
6. Exact Pi host commands to run, likely:
   cd /home/pi/ai-workspace/inventory-ai
   docker compose down
   docker compose up -d --build --force-recreate
   docker compose logs app
   docker compose logs db
   curl -I http://localhost:3010
7. Verification checklist:
   - public storefront loads
   - admin login works
   - admin can create product
   - product appears publicly when active
   - product can be added to cart
   - out-of-stock product blocks checkout
   - notify-me email is saved
   - checkout shows payment not configured if Stripe env is missing
   - order lookup page exists
