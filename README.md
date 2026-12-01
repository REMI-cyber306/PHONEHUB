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
- Two-day delivery confirmation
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

PHONEHUB is a Uganda-focused smartphone shopping platform that helps customers compare real brands and models, review specifications and finishes, add products to a cart and complete a demonstration virtual payment. The platform targets students, professionals and general consumers who want clear information and convenient two-day delivery estimates.

## Market strategy and competitive advantage

PHONEHUB will market through WhatsApp groups, Instagram, TikTok, Google search advertising, campus ambassadors and partnerships with Ugandan technology creators.

### Competitive advantage

- Local UGX prices and a Uganda-focused delivery experience
- Clear specifications, model finishes and a simple comparison flow
- Two-day delivery expectations clearly stated before checkout
- A mobile-first, accessible storefront
- Virtual wallet and administrator tools for a complete demonstration
- Future loyalty features: referral discounts, promotions, verified reviews and after-sales support

PHONEHUB's main advantage is not only low prices. It is the combination of transparent information, convenience, local relevance and trust-building customer support.

## Jumia Uganda market reference

The catalogue uses realistic smartphone photographs and UGX pricing as a local e-commerce market reference: https://www.jumia.ug/mobile-phones/

PHONEHUB remains competitive by offering clear specifications, transparent UGX totals, fast two-day delivery estimates, a single comparison experience and bulk purchasing benefits.

## Bulk buyer special offer

A customer who adds 13 or more phones receives:

- 10 percent discount on the order subtotal
- Free virtual delivery
- A special accessory bundle

The offer is calculated automatically in the cart and checkout. Product stock, exact variants and final market prices should be verified with suppliers before a production launch.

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
