# Subhankar Dutta — Engineering Portfolio

Personal-brand portfolio with a Vite/React frontend and a NestJS + MySQL admin API.

## Public site

The Figma Make / Vite preview runs from the existing frontend server. If the API is offline, the site uses bundled placeholder content.

```bash
npm install
npm run dev
```

## Admin API

1. Copy `.env.example` to `.env` and change secrets before any real use.
2. Start MySQL. Docker Compose maps MySQL to host port 3307 so it does not collide with an existing local server. This machine already has MySQL on 3306, and a `portfolio` database/user can be created there.

```bash
docker compose up -d
```

3. Install and start the API:

```bash
npm run api:install
npm run api:dev
```

4. Open `/admin`. Default local credentials come from `.env.example`.

The public site reads published content when `VITE_API_URL` is set and reachable.

## Content still needed

- Email, LinkedIn, GitHub, resume
- Project roles, screenshots, GitHub links, architecture notes, and any results you want published
- Achievement, certificate, and article assets
- Confirmation of independent-work dates

Do not publish employer names on this site. Placeholders stay labelled until real material is added.
