# Rental Drive authentication setup

The frontend and Django backend now use separate role tokens. Authentication does not add or migrate MySQL tables. Admin sign-in uses one server-configured email and Django password hash; customer sign-in verifies a Google ID token and matches its verified email to an active existing `customer.email` record.

## Django configuration

Copy `D:\project1\backend\.env.example` to `D:\project1\backend\.env` if you do not already have a local `.env`, then set:

- `AUTH_TOKEN_SIGNING_KEY`: a random secret of at least 32 characters. Generate one with `python -c "import secrets; print(secrets.token_urlsafe(48))"`.
- `ADMIN_LOGIN_EMAIL`: the administrator email allowed to sign in.
- `ADMIN_PASSWORD_HASH`: a Django password hash. From `D:\project1\backend`, run:

  ```powershell
  $env:DJANGO_SETTINGS_MODULE = 'rental_vehicle.settings'
  .\venv\Scripts\python.exe -c "import django; django.setup(); from getpass import getpass; from django.contrib.auth.hashers import make_password; print(make_password(getpass('Admin password: ')))"
  ```

- `GOOGLE_OAUTH_CLIENT_ID`: the Google OAuth **Web application** client ID.

The configured Google account must match an existing active customer record by email. Customer sign-up and booking creation are not enabled because the existing backend exposes neither operation.

## Frontend Google configuration

Set `VITE_GOOGLE_CLIENT_ID` in `D:\car_rental\.env` to the same Web application client ID, and in the Google OAuth client settings allow the JavaScript origin `http://localhost:5173`. Restart Vite after editing `.env`. The customer button stays unavailable until this is configured; the backend independently verifies the Google token and client audience.

Keep both `.env` files private. The backend API verifies Google tokens over HTTPS and needs outbound access to Google's token verification endpoint. Admin and customer bearer tokens expire after 30 minutes; signing out clears that role's browser session.
