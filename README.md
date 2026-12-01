# FastShip

FastShip is a shipment management app for sellers and delivery partners. A seller submits a parcel with a destination ZIP code and a recipient’s contact details. FastShip assigns an eligible partner, records tracking events, and sends the recipient a tracking link. The partner updates the shipment through delivery. The recipient can follow its progress and leave a review.

[Run locally](#run-locally) · [Try a delivery](#try-a-delivery) · [How it works](#how-it-works) · [Repository structure](#repository-structure) · [Email and SMS](#email-and-sms) · [Run the tests](#run-the-tests)

## Run locally

Install Git and Docker with Compose v2.20 or later. Start Docker Desktop if you use it. Clone the repository and open the folder containing `compose.yaml` in VS Code. Run the commands below in its integrated terminal.

```sh
git clone https://github.com/ar-vin-1n0/fastship.git
cd fastship
```

Create a random `JWT_SECRET` in the root `.env` once. Keep the same value across restarts. Choose the block for your terminal.

**Windows PowerShell 5.1 or later**

```powershell
if (-not (Select-String -LiteralPath .env -Pattern '^JWT_SECRET=.+' -Quiet -ErrorAction SilentlyContinue)) {
    $bytes = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    $rng.Dispose()
    $key = [Convert]::ToBase64String($bytes)
    [System.IO.File]::AppendAllText("$PWD\.env", "`r`nJWT_SECRET=$key`r`n")
}
```

**Bash, Git Bash or zsh**

```sh
if ! grep -q '^JWT_SECRET=.' .env 2>/dev/null; then
  printf '\nJWT_SECRET=%s\n' "$(openssl rand -hex 32)" >> .env
fi
```

Start the stack and check its status.

```sh
docker compose up --build --wait
docker compose ps -a
```

| Open on your laptop | What you can do |
| --- | --- |
| [FastShip](http://localhost:5173) | Register, sign in, and use the seller or partner dashboard. |
| [Local email inbox](http://localhost:8025) | Read verification, password-reset, and shipment emails in Mailpit. |
| [Interactive API docs](http://localhost:8000/docs) | Inspect request bodies and try the FastAPI endpoints. |
| [OpenAPI schema](http://localhost:8000/openapi.json) | Read the machine-readable API contract. |

The one-time `init-db` container should exit with code 0. Use `docker compose logs --tail=100 api worker` to investigate a failed request or missing email. Run `docker compose down` to stop FastShip and keep your data in the named volumes.

## Try a delivery

1. **Create a service area.** From the repo root, add one ZIP code to the local database. The command can be run more than once.

   ```sh
   docker compose exec db psql -U fastship -d fastship -c "INSERT INTO location (zip_code) VALUES (10001) ON CONFLICT DO NOTHING"
   ```

2. **Register the partner.** Open `/partner/signup`, enter `10001` as a serviceable ZIP code, and set a handling capacity of at least one. Open the verification email in Mailpit and follow the link. Sign in at `/partner/login`.
3. **Register the seller.** Use a second browser profile or private window so you can keep both roles signed in. Open `/seller/signup`, enter the seller’s address and ZIP code, verify the email, and sign in. The dashboard shows shipment counts and the account page shows the registered profile.
4. **Submit a parcel.** As the seller, open **Submit Shipment**. Enter the contents, a weight up to 25 kg, destination `10001`, and a recipient email such as `recipient@example.com`. Leave the optional phone number blank for an email-only test. Look for the parcel on both dashboards and the tracking email in Mailpit.
5. **Complete the delivery.** As the assigned partner, open the shipment and update its status to `in_transit`, then `out_for_delivery`. Read the six-digit verification code in the recipient’s email and use it to confirm `delivered`. The delivery email links to a review form where the recipient can submit a rating from 1 to 5.

If partner signup reports an unsupported ZIP code, use a ZIP code from the `location` table. If submission returns HTTP 406, check that the destination matches a registered partner’s service area and that the partner has available capacity.

## How it works

| Compose service | Responsibility |
| --- | --- |
| `frontend` | Serves the React Router app. Its Axios client calls FastAPI and attaches the signed-in user’s bearer token. TanStack Query loads profiles, shipment lists, and details. |
| `api` | Runs FastAPI under Uvicorn. Routers validate requests and resolve the signed-in user. Services handle accounts, partner assignment, tags, shipment events, and reviews. |
| `db` | PostgreSQL stores sellers, partners, serviceable locations, shipments, event history, tags, and reviews. |
| `init-db` | Creates missing tables from the current SQLModel models and seeds shipment tags. Upgrading an existing database with an older schema requires a separate migration. |
| `redis` | Stores revoked login tokens, verification resend cooldowns, and delivery codes. It also serves as the Celery broker and result backend. |
| `worker` | Runs Celery tasks for templated email and optional Twilio SMS, so the API can queue delivery work for the worker. |
| `mailpit` | Receives SMTP messages in the local setup and exposes them through a browser inbox. |

**Account flow.** Each role has signup, verification, login, profile, password reset, and logout endpoints. Login takes a URL-encoded username (the email address) and password. After verification, the API issues a JWT and the browser stores the token and role. A correct-password login on an unverified account can request another verification email, with a one-minute cooldown.

**Shipment flow.** The API looks up partners that serve the destination ZIP code and assigns one with available capacity. It records a `placed` event and an estimated delivery date. Later events record status, location, and description for the tracking timeline. The seller can manage tags and request cancellation through the API. The recipient uses the emailed tracking and review links without creating an account.

| API area | Main entry points |
| --- | --- |
| Seller and partner accounts | Each role prefix (`/seller` or `/partner`) supports `POST /signup`, `POST /token`, `GET /verify`, `GET /me`, `GET /shipments`, and `GET /logout`. |
| Password recovery | Under either role, `GET /forgot_password` queues the email, `GET /reset_password_form` serves the form, and `POST /reset_password` applies the new password. |
| Partner settings | `POST /partner/` updates the logged-in partner’s settings, including handling capacity. |
| Shipment operations | `POST /shipment/` creates a parcel. `GET /shipment/` and `PATCH /shipment/` use an `id` query parameter. `/shipment/tag` supports adding and removing tags. `GET /shipment/cancel` requests cancellation. |
| Recipient pages | `GET /shipment/track?id=…` serves the timeline. `GET /shipment/review?token=…` serves the review form and `POST /shipment/review` accepts the submission. |

## Repository structure

The tree lists every application, configuration, migration, template, asset, and test file. The three generated or dependency directories under `frontend/` are collapsed. Run `git ls-files` at the root for the complete tracked inventory, including their contents.

<details>
<summary>Expand the repository tree</summary>

```text
fastship/
├── .github/
│   └── workflows/
│       └── docker.yml
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── routers/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── delivery_partner.py
│   │   │   │   ├── seller.py
│   │   │   │   ├── shipment.py
│   │   │   │   └── user.py
│   │   │   ├── schemas/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── delivery_partner.py
│   │   │   │   ├── seller.py
│   │   │   │   └── shipment.py
│   │   │   ├── __init__.py
│   │   │   ├── dependencies.py
│   │   │   └── router.py
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   └── security.py
│   │   ├── database/
│   │   │   ├── __init__.py
│   │   │   ├── models.py
│   │   │   ├── redis.py
│   │   │   └── session.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── base.py
│   │   │   ├── delivery_partner.py
│   │   │   ├── notification.py
│   │   │   ├── seller.py
│   │   │   ├── shipment.py
│   │   │   ├── shipment_event.py
│   │   │   └── user.py
│   │   ├── templates/
│   │   │   ├── password/
│   │   │   │   ├── reset.html
│   │   │   │   ├── reset_failed.html
│   │   │   │   └── reset_success.html
│   │   │   ├── mail_cancelled.html
│   │   │   ├── mail_delivered.html
│   │   │   ├── mail_email_verify.html
│   │   │   ├── mail_out_for_delivery.html
│   │   │   ├── mail_password_reset.html
│   │   │   ├── mail_placed.html
│   │   │   ├── review.html
│   │   │   └── track.html
│   │   ├── workers/
│   │   │   ├── __init__.py
│   │   │   └── task.py
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── main.py
│   │   └── utils.py
│   ├── migrations/
│   │   ├── versions/
│   │   │   ├── 397e2d5ee038_restore_schema.py
│   │   │   ├── 44f74ac4d5bd_add_new.py
│   │   │   ├── b7f156c17b7e_add_email_verification.py
│   │   │   ├── cd7dc6873431_add_shipment_events.py
│   │   │   ├── e31c3a4b5cfe_add_link_model.py
│   │   │   └── fb877c0a1c21_add_new.py
│   │   ├── README
│   │   ├── env.py
│   │   └── script.py.mako
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── alembic.ini
│   └── requirements.txt
├── frontend/
│   ├── .react-router/  # generated route types
│   ├── build/  # compiled client and server bundles
│   ├── components/
│   │   ├── ui/
│   │   │   ├── badge.tsx
│   │   │   ├── breadcrumb.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── drawer.tsx
│   │   │   ├── input-otp.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── loading.tsx
│   │   │   ├── select.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── sidebar.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── sonner.tsx
│   │   │   ├── submit-button.tsx
│   │   │   ├── table.tsx
│   │   │   └── tooltip.tsx
│   │   ├── app-sidebar.tsx
│   │   ├── forgot-password-form.tsx
│   │   ├── login-form.tsx
│   │   ├── shipment-card.tsx
│   │   ├── shipment-view.tsx
│   │   ├── signup-form.tsx
│   │   ├── submit-shipment-form.tsx
│   │   └── update-shipment-form.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx
│   ├── hooks/
│   │   └── use-mobile.ts
│   ├── lib/
│   │   ├── api.ts
│   │   ├── client.ts
│   │   └── utils.ts
│   ├── node_modules/  # installed npm dependencies
│   ├── public/
│   │   └── rider.jpeg
│   ├── routes/
│   │   ├── partner/
│   │   │   ├── forgot-password.tsx
│   │   │   ├── login.tsx
│   │   │   ├── signup.tsx
│   │   │   └── update-shipment.tsx
│   │   ├── seller/
│   │   │   ├── forgot-password.tsx
│   │   │   ├── login.tsx
│   │   │   ├── signup.tsx
│   │   │   └── submit-shipment.tsx
│   │   ├── account.tsx
│   │   ├── dashboard.tsx
│   │   └── home.tsx
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── app.css
│   ├── package-lock.json
│   ├── package.json
│   ├── react-router.config.ts
│   ├── root.tsx
│   ├── routes.ts
│   ├── tsconfig.json
│   └── vite.config.ts
├── pytest/
│   ├── conftest.py
│   ├── flows.py
│   ├── requirements.txt
│   ├── test_accounts.py
│   ├── test_browser.py
│   └── test_shipments.py
├── .gitignore
├── README.md
├── compose.yaml
├── package-lock.json
└── pytest.ini
```

</details>

| If you are changing… | Start here |
| --- | --- |
| A page or form | [Page routes](frontend/routes.ts), [page implementations](frontend/routes/), and [shared components](frontend/components/) |
| Login or API calls in the browser | [Authentication context](frontend/contexts/AuthContext.tsx), [API configuration](frontend/lib/api.ts), and [typed client](frontend/lib/client.ts) |
| An endpoint or its payload | [Router registration](backend/app/api/router.py), [role and session dependencies](backend/app/api/dependencies.py), and [API schemas](backend/app/api/schemas/) |
| Assignment, tracking, or notifications | [Business logic](backend/app/services/), [worker tasks](backend/app/workers/task.py), and [HTML templates](backend/app/templates/) |
| Persistence or local startup | [Database models](backend/app/database/models.py), [database initialization](backend/app/database/session.py), [migration history](backend/migrations/), and [Compose configuration](compose.yaml) |
| A regression test | [Account tests](pytest/test_accounts.py), [shipment tests](pytest/test_shipments.py), and [browser flows](pytest/test_browser.py) |

## Email and SMS

For local development, read messages in [Mailpit](http://localhost:8025). To deliver to a personal inbox, set the following in the root `.env` using your SMTP provider’s settings. Use an authorized sender for `MAIL_FROM`. This example uses STARTTLS on port 587.

```dotenv
MAIL_SERVER=smtp.example.com
MAIL_PORT=587
MAIL_USERNAME=your-smtp-username
MAIL_PASSWORD=your-smtp-password
MAIL_FROM=verified-sender@example.com
MAIL_STARTTLS=true
MAIL_SSL_TLS=false
USE_CREDENTIALS=true
VITE_MAILBOX_URL=
```

When a shipment includes a recipient phone number, the worker sends the out-for-delivery code by SMS. Configure `TWILIO_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_NUMBER` to exercise that path. Apply configuration changes with `docker compose up --build --wait`. Verification, tracking, and reset links in this local setup open on the laptop running FastShip.

## Run the tests

Use a disposable local stack with the default Mailpit configuration. The tests create real accounts, shipments, reviews, and service-area data. From the repo root, with Docker running and `.env` configured, run the following commands.

```sh
docker compose up --build --wait
python -m pip install -r pytest/requirements.txt
python -m playwright install chromium
python -m pytest -q pytest
```

The suite exercises seller and partner signup, email delivery and verification, login, password recovery, account access, and logout. It also covers shipment creation, delivery confirmation, review submission, cancellation, tags, missing shipments, and API documentation routes. Playwright checks both roles in Chromium against the running frontend.

The **Docker Compose** workflow runs the suite on pull requests and pushes to `master`. GitHub Actions generates a temporary signing key, builds the images, starts a fresh stack, installs Chromium, runs pytest, and removes the CI volumes. To run it manually, open **Actions → Docker Compose → Run workflow**. [Workflow definition](.github/workflows/docker.yml)
