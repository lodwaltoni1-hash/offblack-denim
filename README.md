# OFFBLACK DENIM

Independent denim and contemporary streetwear e-commerce storefront — **Not Made To Fit In.**

**Live Deployment:** https://offblack-denim-815238642937.asia-east1.run.app

## Highlights

- **Brand Identity & Editorial Design System:** Washed charcoal, deep black, concrete grey, muted metallic silver, and off-white palette with `Archivo`, `Instrument Serif`, `Inter`, and `JetBrains Mono`. Custom geometric emblem and animated wordmark.
- **Flagship Garment — Off-Duty Wide-Leg Denim (₹730 INR):**
  - **Washed Charcoal:** Genuine **8-frame interactive 360° turntable** (`0°`, `45°`, `90°`, `135°`, `180°`, `225°`, `270°`, `315°`) with drag/touch/keyboard rotation, degree scrubber, auto-spin, studio gallery, and full-screen pinch-to-zoom lightbox.
  - **Vintage Light Indigo:** Multi-angle gallery cropped directly from supplied garment reference photography.
- **Six Curated Collections:** Wide-Leg Denim, Vintage Collection, Washed Black, Graphic Denim, Limited Editions, and New Arrivals — with live search, price range filter, and sorting.
- **Shopping & Client Care:** Persistent Firestore-backed bag, wishlist, per-size restock alerts, size guide (`in`/`cm`), newsletter subscription, contact form, FAQ, and policy pages.
- **Honest UPI & PhonePe Checkout:** Atomic Firestore inventory reservation on order creation and automatic restoration on cancellation. Supports dynamic UPI deep link + QR code (with 12-digit UTR submission for manual verification) and server-signed SHA-256 PhonePe Payment Gateway + webhook verification. **Never simulates fake payment confirmations.**
- **Security:** Google Sign-In via Firebase Auth (`verifyIdToken` server-side) and least-privilege `firestore.rules` (independently audited **4 / 5 PASS**).

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Vanilla CSS design tokens, `lucide-react`
- **Backend:** Node.js 22, Express 4, `firebase-admin` (Firestore & Auth), `qrcode`
- **Database & Hosting:** Google Cloud Firestore Enterprise DB & Cloud Run

## Local Development

```bash
npm install
npm run dev      # Frontend on http://localhost:5173 (proxies /api to :8080)
npm run build    # Typecheck + production bundle into ./dist
npm start        # Production Express server on PORT (default 8080)
```

Copy `.env.example` to `.env` (never commit `.env`) and configure live credentials before processing real payments.

## Environment Variables (UPI & PhonePe)

| Variable | Purpose |
| --- | --- |
| `PORT` | Server listening port (defaults to `8080`) |
| `PUBLIC_BASE_URL` | Public HTTPS origin for PhonePe redirects & webhook callbacks |
| `MERCHANT_UPI_VPA` | Merchant UPI ID (enables real `upi://pay` deep link & QR code) |
| `MERCHANT_UPI_NAME` | Payee display name shown in UPI apps (`OFFBLACK DENIM`) |
| `PHONEPE_MERCHANT_ID` | PhonePe Payment Gateway Merchant ID |
| `PHONEPE_SALT_KEY` | PhonePe Salt Key (keep strictly in host Secret Manager) |
| `PHONEPE_SALT_INDEX` | PhonePe Salt Index (default `1`) |
| `PHONEPE_ENV` | `UAT` (sandbox) or `PROD` (live) |

## Deploying to Cloud Run

```bash
npm install
npm run build
npm prune --omit=dev
gcloud alpha run deploy offblack-denim \
  --project=<YOUR_PROJECT_ID> \
  --source . --no-build --base-image=nodejs22 --run-upload \
  --region=asia-east1 --allow-unauthenticated
```

## Pre-Launch Checklist

- Connect real `MERCHANT_UPI_VPA` or `PHONEPE_*` credentials in your production environment.
- Replace pending merchant contact, studio address, social handle, GST/entity, and dispatch/return policy details in `src/config/brand.ts` and `src/pages/InfoPages.tsx`.
- Replace concept-preview visuals in `public/images/` with final studio shoots before commercial launch.
- Review and harden `firestore.rules` before broad public traffic.

## Media Transparency

Product imagery explicitly distinguishes reference garment photography (`Vintage Light Indigo`) from multi-angle visual concept renders (`Washed Charcoal` 360° turntable) and digital wash concept studies.
