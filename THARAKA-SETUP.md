# THARAKA TRAVELS – Handover & Deployment Checklist

## Branding updated
- Public site and admin portal display THARAKA TRAVELS.
- Transparent supplied THARAKA TRAVELS logo is installed at `frontend/public/tharaka-travels-logo.webp`.
- Brand palette is navy blue, white and gold.
- Legacy EME contact information, social profiles, TripAdvisor profile and canonical-domain redirects have been removed from the frontend configuration.
- New booking references use the `THR-YYYY-XXXXXX` prefix.

## Frontend configuration
Copy `.env.example` to `.env` and fill in the actual deployment values:
- `VITE_API_URL`: Laravel API base URL, ending in `/api/v1`.
- `VITE_SITE_URL`: actual public website origin (used for canonical URLs/SEO).
- `VITE_WHATSAPP_NUMBER`: digits only, including country code.
- `VITE_CONTACT_PHONE`, `VITE_CONTACT_EMAIL`, `VITE_CONTACT_LOCATION`.
- `VITE_GOOGLE_MAPS_API_KEY` and `VITE_GOOGLE_MAP_ID`.
- Social media URLs and optional TripAdvisor profile URL.

Do not publish the old EME phone number, email, domain or social accounts for THARAKA TRAVELS.

## Backend configuration
- Copy `.env.example` to `.env`.
- Set `APP_NAME="THARAKA TRAVELS"`, `APP_URL`, `FRONTEND_URL`, `APP_TIMEZONE=Asia/Colombo`.
- Configure MySQL database credentials, mail transport, `BOOKING_ADMIN_EMAIL`, and a strong `THARAKA_ADMIN_PASSWORD`.
- Set `THARAKA_ADMIN_EMAIL` and optionally `THARAKA_ADMIN_NAME` before running `php artisan db:seed`.
- The seeder no longer creates a known default admin login/password. If admin credentials are not configured, no admin account is seeded.
- Run `php artisan key:generate`, `php artisan migrate --force`, `php artisan db:seed --force`, `php artisan storage:link`, `php artisan config:cache`, and `php artisan route:cache` after reviewing production environment settings.
- Configure HTTPS, CORS origins, mail credentials, backups, queue worker and scheduler for production.

## Quotation response behavior
- A quotation can be confirmed or declined once, before the travel date.
- Both actions are closed from 00:00 on the travel date in the configured application timezone (use `Asia/Colombo` for Sri Lanka operations).
- The response endpoint locks the booking row during the state change, clears the response token, and writes booking history.
- Confirm/Decline email buttons have a prominent green Confirm action and a smaller muted grey Decline action.

## Items requiring THARAKA TRAVELS business details / credentials
- Production website domain and API domain.
- Official phone, WhatsApp, email, business address and social media URLs.
- Google Maps API key and Map ID.
- SMTP/mail credentials and booking notification recipient.
- PayHere merchant ID/secret and sandbox/live decision, if online payments are required.
- Customer registration/login requirements and customer account workflows.
- Real vehicle, driver, destination, tour package, pricing, review and gallery content.

## Verification status
- Backend PHP syntax checks passed for `app`, `routes`, and `database` PHP files.
- Laravel API route discovery succeeded (77 API routes).
- Automated PHPUnit suite could not run in this environment because PHP extensions `dom`, `mbstring`, and `xmlwriter` are missing.
- Frontend dependency installation did not complete because npm registry requests timed out; therefore Vite build/lint has not been verified here.
- Database migrations, live email delivery, Google Maps, PayHere, and production deployment have not been exercised.
