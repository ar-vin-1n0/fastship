# FastShip with Docker

FastShip runs a React frontend, FastAPI, a Celery worker, PostgreSQL, Redis, and a Mailpit inbox. Use Docker with Compose v2.20 or later.

## Run locally

From the repository root, add a random signing key to the root `.env` once. If the file already has `JWT_SECRET`, keep the existing value. In Bash or Git Bash, run:

```sh
echo "JWT_SECRET=$(openssl rand -hex 32)" >> .env
docker compose up --build --wait
```

Open the [frontend](http://localhost:5173), [API docs](http://localhost:8000/docs), or [local email inbox](http://localhost:8025). Register a seller and open the verification email in Mailpit before signing in. SMS delivery requires a Twilio account. To exercise it, set `TWILIO_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_NUMBER` in the root `.env`.

To register a delivery partner, add a supported ZIP code first. For example:

```sh
docker compose exec db psql -U fastship -d fastship -c 'INSERT INTO location (zip_code) VALUES (10001) ON CONFLICT DO NOTHING'
```

The `init-db` service creates missing tables from the application's current SQLModel definitions on startup. This setup uses a dedicated local database volume. Existing databases with older schemas require a separate migration.

Run `docker compose logs -f api worker` to inspect API requests and background tasks. Run `docker compose down` to stop the stack and keep the named data volumes.

## GitHub Actions

The **Docker Compose** workflow builds and starts the same Compose file for pull requests and pushes to `master`. It checks the frontend, registers a seller through the API, and verifies the worker delivers the registration email to Mailpit. The runner generates its own signing key. You can also start it from **Actions → Docker Compose → Run workflow** after the workflow is on the default branch.
