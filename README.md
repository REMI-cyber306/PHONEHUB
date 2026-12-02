# PHONEHUB | Virtual E-Commerce Demonstration

A responsive smartphone e-commerce front-end project built with HTML, CSS and vanilla JavaScript.

## Open in Visual Studio Code

1. Download and extract `PHONEHUB.zip`.
2. Open Visual Studio Code.
3. Choose **File → Open Folder** and select the extracted `PHONEHUB` folder.
4. Open `index.html`.
5. Recommended: install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server**.

You can also double-click `index.html` to open it in a browser.

## Project structure

```text
PHONEHUB/
├── index.html
├── README.md
├── css/
│   └── style.css
└── js/
    ├── products.js
    └── app.js
```

## Features

- Responsive homepage and product catalogue
- Brand filters and price sorting
- Six smartphone listings
- Product detail view with specifications and descriptions
- Shopping cart with quantity and subtotal
- Customer login with an UGX 10,000,000 virtual wallet
- Virtual wallet payment at checkout
- Same-day insured VIP delivery confirmation
- Administrator login and order dashboard
- Browser localStorage persistence
- Orders and activity are shared across browsers through `/api/store.js` and Neon PostgreSQL.

## Important notes

- This front-end is a demonstration. It does not move real money or contact a real courier.
- The listed phone prices and specifications are sample data.
- Wallet, accounts, orders and admin information are stored in browser localStorage.
- The administrator uses the same **Log in** form as customers: name `Administrator`, email `admin@phonehub.com`, and password `admin123`.
- The admin dashboard shows wallet users, orders, paid revenue, and a website activity log.
- Admin access is hidden from the public header. Open `index.html#admin`, use `?admin=1`, or press `Ctrl+Alt+A` to open the admin login.
- Admin access in this demonstration uses username `admin` and password `admin123`. Change this or replace it with secure authentication before production use.
- For a production launch, add server-side authentication, encrypted database storage, inventory management, HTTPS and an approved payment and courier integration.
- Orders, accounts and activity are cached in browser localStorage and synchronized to Neon PostgreSQL for cross-browser visibility.
- Neon adds `DATABASE_URL` and other PostgreSQL variables to Vercel automatically.
- Redeploy after connecting Neon.

## Product description

PHONEHUB is Uganda’s premier online destination for verified flagship smartphones priced from UGX 1.5M and above. It solves the trust deficit and downtown shopping hassle with transparent serial and IMEI verification, insured same-day delivery, on-the-spot setup and trade-in support.

## Market strategy and competitive advantage

PHONEHUB will acquire executives through Google Search and LinkedIn while reaching affluent youth through TikTok and Instagram Reels with Ugandan lifestyle creators, supported by a direct WhatsApp VIP Concierge.

### Competitive advantage

- Pre-payment IMEI and serial verification
- 1-year warranty protection and insured same-day delivery
- Seamless trade-ins and on-the-spot setup
- Annual trade-in credits and priority flagship pre-orders
- A mobile-first, accessible storefront
- UGX 10,000,000 virtual-wallet demonstration and administrator tools

PHONEHUB’s advantage is transparent verification, convenience, local relevance and trust-building service—not mass-market low prices.

## Jumia Uganda market reference

The catalogue uses realistic smartphone photographs and UGX pricing as a local e-commerce market reference: https://www.jumia.ug/mobile-phones/

PHONEHUB remains competitive through verified flagship products, insured same-day delivery, simple checkout and high-value customer retention.

## Social links

- Instagram: https://www.instagram.com/ashabaaugustus
- TikTok: https://www.tiktok.com/search?q=PAPA%20Augustus%20Ashaba&type=user
- X: https://x.com/AshabaAugu90129

## Deploy to Vercel

1. Push this project to GitHub or GitLab.
2. Import the repository in Vercel.
3. Select this folder as the project root.
4. Deploy without a build command; Vercel serves `index.html` as a static site.

The included `vercel.json` supports clean static hosting.
