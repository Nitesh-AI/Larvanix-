# Standing Water Reports — GitHub Pages edition

This is a GitHub-only, static version of the map. It does not need Render or a server.

## Publish on GitHub Pages

1. Create/open a GitHub repository, for example `standing-water-reports`.
2. Upload **all files and folders in this project** to the repository root:
   - `index.html`
   - `data/reports.json`
   - `README.md`
3. Commit the files to the `main` branch.
4. In the repository, open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select branch `main` and folder `/ (root)`, then click **Save**.
7. Wait for GitHub Pages to publish. The URL will be:
   `https://YOUR-GITHUB-USERNAME.github.io/REPOSITORY-NAME/`

## Add or update reports

Edit `data/reports.json` in GitHub and commit the change. Each report uses:

```json
{
  "id": 2,
  "lat": 28.4595,
  "lon": 77.0266,
  "photo": "https://example.com/report-photo.jpg",
  "note": "Waterlogging near the road.",
  "created": 1796083200,
  "status": "reported"
}
```

- `lat` and `lon`: map coordinates
- `photo`: publicly accessible image URL
- `created`: Unix timestamp in seconds
- `status`: `reported`, `inspected`, or `cleared`

Keep `id` values unique. JSON must be valid; commas and quotation marks matter.

## Important limitations of GitHub-only hosting

GitHub Pages serves static files. It cannot securely process admin logins, accept WhatsApp webhook submissions, or write changes back to the repository from the map page. To update reports, edit `data/reports.json` in GitHub and commit. The map refreshes from that file when the published site updates.
