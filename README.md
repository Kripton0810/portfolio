# Subhankar Dutta — Engineering Portfolio

Personal-brand portfolio with a Vite/React frontend and a NestJS + MySQL admin API.

## Public site

The Vite frontend serves the public site. If the API is offline, the site uses bundled placeholder content.

```bash
npm install
npm run dev
```

## Admin API

1. Copy `.env.example` to `.env` and change secrets before any real use.
2. Start MySQL. Docker Compose maps MySQL to host port 3307 so it does not collide with an existing local server.

```bash
docker compose up -d
```

3. Install and start the API:

```bash
npm run api:install
npm run api:dev
```

4. Open `/admin`. Default local credentials come from `.env.example`.

The public site reads published content when `VITE_API_URL` is set and reachable. Contact links and the resume stay as placeholders until they are added in `/admin`.
