# BN Traders – E-commerce Platform (MERN)

An online clothing and accessories store built with the **MERN stack** (MongoDB, Express, React, Node.js) for a Web Technology university project. Customers can browse products, add them to a cart and place orders. The store owner manages everything from an admin panel.

## Features

### Storefront
- Home page with an image slider, promo banners, featured and latest products, a photo gallery and customer reviews
- Categories and subcategories, with filtering and keyword search
- Product pages with multiple images, sizes, colours, sale prices and star ratings
- Live product search in the header
- Shopping cart saved in the browser (prices and stock are re-checked by the server)
- Checkout with an optional separate shipping address and cash on delivery
- Order confirmation email
- Contact form and newsletter sign-up

### Admin panel (`/admin`)
- Dashboard with sales totals, order counts and monthly sales/order charts
- Add, edit and delete categories, subcategories and products, with image upload
- Product options: sizes, colours, discounts, featured flag, stock status, rich-text description
- Order management: view orders, update status (the customer is emailed), download a PDF receipt, export to Excel
- Moderate reviews (approve or feature them), and view contact messages and newsletter subscribers
- Homepage content management (slider, promos, banners, gallery)
- Shipping charge setting and admin password change
- Login with JSON Web Tokens

## Technologies
| Layer | Used |
|---|---|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express 5, REST API |
| Frontend | React 19, React Router, Vite, Axios |
| Libraries | JSON Web Token + bcrypt (admin login), Multer (image upload), Nodemailer (email), PDFKit (receipts), ExcelJS (Excel export), Chart.js (dashboard charts), React Quill (rich text) |

## Requirements
- Node.js 20 or newer
- MongoDB 6 or newer, running locally (or a MongoDB Atlas connection string)

## Installation

```bash
# 1. Clone the project
git clone https://github.com/zohaib-90/ecommerce-platform.git
cd ecommerce-platform

# 2. Install all dependencies (root, server and client)
npm run install-all

# 3. Create the server environment file
cp server/.env.example server/.env
```

4. Open `server/.env`. Set `JWT_SECRET` to any long random text. If MongoDB is not on `mongodb://127.0.0.1:27017`, change `MONGO_URI`.

```bash
# 5. Create the admin account and some sample products
npm run seed:demo        # or "npm run seed" for the admin account only

# 6. Start the API and the React app together
npm run dev
```

Open **http://localhost:5173** in your browser. The API runs on http://localhost:5000.

### Running in production mode
```bash
npm run build    # builds the React app into client/dist
npm start        # the Express server serves the API and the built app
```
Then open **http://localhost:5000**.

## Admin login
| | |
|---|---|
| URL | http://localhost:5173/admin/login |
| Email | `admin@bntraders.com` |
| Password | `123ADMINzxc` |

`npm run seed:demo` adds three categories, ten products and a few reviews, so the store isn't empty. With `npm run seed`, the store starts empty: add a **Category**, then a **Subcategory**, then **Products**.

Emails are written to `server/logs/mail.log` by default. To send real emails, fill in the `MAIL_*` settings in `server/.env`.

## Project structure
```
server/
  src/server.js              starts the API
  src/app.js                 Express app, routes, static files
  src/models/                Mongoose models (Product, Order, Category, ...)
  src/routes/shop.js         storefront API: products, cart, checkout, contact
  src/routes/auth.js         admin login
  src/routes/admin/          admin API: catalogue, orders, site content, settings
  src/middleware/            login check, image upload, error handling
  src/utils/                 email, PDF receipt, Excel export, pricing
  src/seed.js                admin account and demo data
  uploads/                   uploaded images
client/
  src/App.jsx                all page routes
  src/pages/shop/            storefront pages
  src/pages/admin/           admin panel pages
  src/components/            header, footer, sidebar, tables, forms
  src/context/               cart, login and shop data state
  public/                    template CSS, fonts and images
```

## API overview
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/shop/home` | Home page data |
| GET | `/api/shop/products?category=&q=&page=` | Product list |
| GET | `/api/shop/products/:slug` | Product details and reviews |
| POST | `/api/shop/cart/quote` | Price the cart |
| POST | `/api/shop/orders` | Place an order |
| POST | `/api/auth/login` | Admin login, returns a token |
| GET/POST/PUT/DELETE | `/api/admin/...` | Admin features (token required) |

## Credits
- Storefront design based on the free **Wish** HTML template by [ThemeWagon](https://themewagon.com)
- Admin panel design based on **Kaiadmin** by [ThemeKita](https://themekita.com)
