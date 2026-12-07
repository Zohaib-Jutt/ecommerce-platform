# BN Traders – E-commerce Platform

An online clothing store built with **Laravel 13** for a Web Technology university project. Customers can browse products, add them to a cart and place orders. The store owner manages everything from an admin panel.

## Features

### Storefront
- Home page with an image slider, promo banners, featured and latest products, and customer reviews
- Categories and subcategories, with filtering
- Product pages with multiple images, sizes, colours, sale prices and star ratings
- Live product search (AJAX)
- Session-based shopping cart
- Checkout with an optional separate shipping address and cash on delivery
- Order confirmation email
- Contact form and newsletter sign-up

### Admin panel (`/admin`)
- Dashboard with sales totals, order counts and monthly sales/order charts
- Add, edit and delete categories, subcategories and products, with image upload
- Product options: sizes, colours, discounts, featured flag, stock status
- Order management: view orders, update status (the customer is emailed), download a PDF receipt, export to Excel
- Moderate reviews (approve or feature them), and view contact messages and newsletter subscribers
- Homepage content management (slider, promos, banners, gallery)
- Shipping charge setting and admin password change

## Technologies
| Layer | Used |
|---|---|
| Backend | PHP 8.3+, Laravel 13 |
| Database | MySQL / MariaDB (SQLite also supported) |
| Frontend | Blade templates, Bootstrap, jQuery, AJAX |
| Libraries | barryvdh/laravel-dompdf (PDF receipts), maatwebsite/excel (Excel export), Chart.js |

## Requirements
- PHP 8.3 or newer, with the `pdo_mysql`, `mbstring`, `gd`, `zip`, `fileinfo` and `intl` extensions
- Composer
- MySQL or MariaDB

## Installation

```bash
# 1. Clone the project
git clone https://github.com/zohaib-90/ecommerce-platform.git
cd ecommerce-platform

# 2. Install dependencies
composer install

# 3. Create the environment file and app key
cp .env.example .env
php artisan key:generate
```

4. Create an empty MySQL database (for example `bn_traders`). Then edit `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=bn_traders
DB_USERNAME=root
DB_PASSWORD=
```

```bash
# 5. Create the tables and the admin account
php artisan migrate --seed

# 6. Make uploaded images visible
php artisan storage:link

# 7. Start the server
php artisan serve
```

Open **http://127.0.0.1:8000** in your browser.

## Admin login
| | |
|---|---|
| URL | http://127.0.0.1:8000/admin/login |
| Email | `admin@bntraders.com` |
| Password | `123ADMINzxc` |

The store starts empty. Log in to the admin panel and add, in this order: a **Category**, then a **Subcategory**, then **Products**.

Emails are written to `storage/logs/laravel.log` by default (`MAIL_MAILER=log`). To send real emails, set your SMTP details in `.env`.

## Project structure
```
app/Http/Controllers/FrontendController.php   storefront pages, checkout, contact, search
app/Http/Controllers/Frontend/CartController.php   cart
app/Http/Controllers/Backend/                 admin panel controllers
app/Models/                                   database models
database/migrations/                          database tables
resources/views/frontend/                     storefront pages
resources/views/backend/                      admin panel pages
routes/web.php                                all routes
```

## Credits
- Storefront design based on the free **Wish** HTML template by [ThemeWagon](https://themewagon.com)
- Admin panel design based on **Kaiadmin** by [ThemeKita](https://themekita.com)
