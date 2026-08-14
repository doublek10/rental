# cPanel PHP API deployment

1. Upload the `cpanel-api` folder to an HTTPS cPanel subdomain or `/api` directory.
2. Copy `config.example.php` to `config.php` on cPanel and set the real MySQL database name, user, password, and the exact Vercel origin.
3. Rotate the MySQL credentials from the legacy PHP archive before deployment.
4. In Vercel, add `NEXT_PUBLIC_PHP_API_URL`, for example `https://api.example.com`.
5. Ensure the API and Vercel app both use HTTPS. Cross-origin PHP sessions require `HttpOnly`, `Secure`, and `SameSite=None` cookies.
6. Confirm the existing MySQL tables are named `master_contral`, `rooms`, `tenants`, `rent_amounts`, `invoice`, `balance_sheet`, `bbilt`, `webhook_queue`, `areas`, and `multipliers`, with the columns used by the original PHP files.
7. Test login first, then dashboard, rooms, tenants, rent amounts, invoices, payments, billing, and settings.

The API intentionally does not include database credentials. Do not expose `config.php` publicly or commit it to GitHub.
