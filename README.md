# Trifolium SEO – GO / NO-GO

Decision deck for the Trifolium (trifolium.co.il) organic SEO project, by Finext.
Each slide is one proposed site change; the client marks **GO** or **NO-GO** and can leave a note.

- Live page: GitHub Pages (`index.html`, images in `img/`).
- Decisions: stored in a Google Sheet through a Google Apps Script web app (`apps-script/Code.gs`).
- `config.js` holds the web app URL (`window.GNG_ENDPOINT`). Empty = read-only page.

## Connecting the Google Sheet

1. Create a Google Sheet (e.g. "Trifolium GO/NO-GO decisions").
2. Extensions → Apps Script, paste `apps-script/Code.gs`, save.
3. Deploy → New deployment → type **Web app**; Execute as **Me**; Who has access **Anyone**. Authorize.
4. Copy the `/exec` URL into `config.js` and push.

Every save appends a row (`timestamp, round, id, status, note, name`); the page shows the latest row per decision.

## Rules

- Articles and herb pages never link to or recommend specific products.
