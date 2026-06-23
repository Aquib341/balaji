# BALAJI FOOD PRODUCTS — Premium Brand Website + Bill Generator

## Original Problem Statement
Premium semantic website for BALAJI FOOD PRODUCTS (savory snacks manufacturer, Raniganj, West Bengal, est. 1999, FSSAI FSSL22813003004493). Six sections: cinematic Hero with floating 3D pack imagery, About with FSSAI trust, Production Video Gallery, Product Catalog with retail/wholesale tiers, Bill Generator utility (dropdown products, kg quantity, dynamic volume discounts, GST, branded PDF invoice), and bulk-order Contact form. Stack: React (template-mandated, not Next.js) + FastAPI + MongoDB. Premium dark heritage aesthetic with red+gold spice palette.

## Architecture
- **Frontend**: React 19 + React Router v7, framer-motion, jsPDF + jspdf-autotable, Tailwind, shadcn/ui (Select, Tabs, Input, Label, Textarea, Sonner toaster), Playfair Display + Outfit fonts
- **Backend**: FastAPI + Motor (Mongo) — endpoints: `/api/products`, `/api/inquiries` (POST + GET), `/api/status`
- **Routes**: `/`, `/about`, `/products`, `/gallery`, `/bill-generator`, `/contact`

## User Personas
- Distributor / wholesale buyer — needs quick branded invoices with volume discounts
- Retailer / shop owner — browses catalog, places bulk inquiries
- HoReCa partner / curious consumer — story + FSSAI trust + contact

## Core Requirements (static)
- Brand: BALAJI FOOD PRODUCTS, est. 1999, FSSAI FSSL22813003004493
- Address: G.C. Mondal Road, Raniganj, West Bengal
- Phones: +91 9641681636, +91 9434201206
- Email: Balajeefoodproductss@gmail.com
- 5 product lines: Chanachur, Mix Namkeen, Lite Chira Mixture, Sev, Special Jhal Mixture (retail + wholesale ₹/kg)
- Volume tiers: 10kg→5%, 50kg→10%, 100kg→12%; GST 5%

## Implemented (2026-02)
- Cinematic Hero: looping background video + 4 floating product packs reacting to mouse parallax (framer-motion useMotionValue + useSpring), animated stats footer
- Brand Marquee strip
- About: story copy + FSSAI gold-glow badge + 4-pillar grid (Manufacturer / Wholesaler / Retailer / Certified)
- Product Catalog: 5 cards with hover-reveal flavor notes + retail/wholesale dual pricing
- Production Gallery: bento-style tile grid mixing video and stills with full-screen lightbox
- Bill Generator (priority feature): wholesale/retail tab, multi-line items with shadcn Select, live computed summary panel with tier discount + GST + grand total, branded PDF download (red/gold letterhead + FSSAI stamp)
- Contact form: full inquiry capture → POST /api/inquiries → MongoDB
- Persistent footer: FSSAI badge + clickable phones/email + address
- All interactive elements have kebab-case data-testid

## Backend Endpoints
- GET `/api/products` — seeded 5 products
- POST `/api/inquiries` (name, phone required → 400 otherwise) — persists to Mongo
- GET `/api/inquiries` — list inquiries (admin)

## Test Results
- iteration_1.json — ALL PASS. Backend 5/5 pytest. Bill Generator math validated (60kg Chanachur wholesale: ₹5386.50). PDF download verified. Contact form submits + success state.

## Backlog (P1/P2)
- P1: Admin login + inquiries dashboard (currently only API exposed)
- P1: Email notification on inquiry submission (Resend / SendGrid integration)
- P1: Save invoice records to Mongo for re-download history
- P2: WhatsApp click-to-chat float button
- P2: Distributor login portal for self-serve PDF invoices
- P2: Product image upload via object storage (replace static pack images)
- P2: Multi-language (Hindi / Bengali) toggle

## Next Tasks
- Deploy + share URL with client
- Capture real production-floor video to replace cinematic placeholder
- Confirm pricing with proprietor and adjust `/app/frontend/src/lib/data.js`

## Iteration 2 (2026-02) — Admin + Orders + Email
- **Removed**: floating pack images that overlapped hero text → replaced with ambient red/gold radial glows. Hero CTA now points to /order.
- **Added JWT auth**: single admin (auto-seeded `admin@balajifoodproducts.com` / `Balaji@1999`). HttpOnly cookie + Bearer fallback. Endpoints: POST /api/auth/login, /api/auth/logout, GET /api/auth/me.
- **Bill Generator** moved out of public navigation into `/admin` (Bill Generator tab). Public users no longer see it.
- **Public Place Order** flow at `/order`: cart-style multi-product selection, customer + delivery address, posts to /api/orders, shows confirmation with order ID.
- **Admin Dashboard** at `/admin` (protected): stats (orders/revenue/pending/products), Orders tab (list with status select: new/confirmed/shipped/delivered/cancelled), Products tab (add/edit/delete with image, accent, retail/wholesale, flavor notes), Bill Generator tab embedded.
- **Products migrated** to MongoDB with seed-on-startup. Frontend now reads `/api/products` everywhere.
- **Order email via Resend**: ready & wired (HTML template, async non-blocking via asyncio.to_thread). Currently NO-OP because `RESEND_API_KEY` is empty in `.env`. **To enable**: add a key from resend.com to `/app/backend/.env` and `sudo supervisorctl restart backend`.
- Test report: `/app/test_reports/iteration_2.json` — all 9 backend tests + frontend flows PASS, 0 issues.
