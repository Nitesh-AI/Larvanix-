# Standing Water Reports

This package contains the supplied Leaflet map UI plus a small Node/SQLite API
that implements the endpoints expected by the page.

## Deploy to Render

1. Create a GitHub repository and upload the contents of this folder.
2. In Render, choose **New + → Blueprint** and connect that repository.
3. Render reads `render.yaml`, creates the web service and persistent disk,
   and generates `ADMIN_KEY` and `BOT_API_KEY`.
4. After deployment, open the service URL. The map will ask for the
   `ADMIN_KEY` value from the Render service's Environment page.
5. Keep both keys private. Do not put either key in public code or share it
   in screenshots.

## API contract

- `GET /api/reports` — requires `X-Admin-Key: <ADMIN_KEY>`
- `PATCH /api/reports/:id` — requires `X-Admin-Key: <ADMIN_KEY>`,
  JSON body `{"status":"inspected"}` (or `reported` / `cleared`)
- `POST /api/reports` — requires `X-Bot-Key: <BOT_API_KEY>`,
  JSON body with `lat`, `lon`, and `photo` (public HTTP(S) image URL);
  optional `note`, `reporter` (last four digits only), and `created`
  (Unix seconds)
- `GET /health` — health check

## Important integration note

The supplied HTML mentions a WhatsApp bot as the source of reports, but the
uploaded file does not include the WhatsApp bot integration or its provider
credentials/webhook. This deployment supplies the report API; the existing
bot must be configured to call `POST /api/reports` using the `X-Bot-Key`.
Photo hosting must provide a publicly accessible image URL.

## Local run

Requires Node.js 20+.

```bash
npm install
ADMIN_KEY='choose-a-long-random-secret' BOT_API_KEY='another-long-random-secret' npm start
```

Open http://localhost:3000
