# Aishwarya Kumar Designs — Website

A static website (plain HTML, CSS and JavaScript — no build step, no database) that runs on any basic web hosting plan.

## Pages
- `index.html` — home page: hero slideshow, studio intro, featured projects, portfolio mosaic, process, call to action
- `projects.html` — all 10 projects with filterable cards, full image galleries (lightbox) and an **Open in OneDrive** link per project
- `contact.html` — enquiry form (sent to a Google Form) plus Instagram link and QR code

## Structure
```
assets/img/logo/        logo variants (transparent: light, dark, bronze) + favicon
assets/img/projects/    web-optimised project photos (full size + thumbnails)
assets/img/instagram-qr.svg
css/style.css
js/projects-data.js     project list (titles, locations, images, OneDrive links)
js/main.js              slideshow, galleries, lightbox, contact form
serve.ps1               local preview server (Windows PowerShell)
```

## Preview locally
```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1 -Port 5173
```
Then open http://127.0.0.1:5173/

## Publish
Upload every file and folder (except `serve.ps1` and this README) to the `public_html` / `www` folder of your hosting plan via the host's File Manager or FTP. It also works on free static hosts (GitHub Pages, Netlify, Cloudflare Pages).

## Contact form
Enquiries are sent to a Google Form ("Aishwarya Kumar Designs - Enquiries"); responses appear in the form's **Responses** tab (link it to a Google Sheet if you like).
To get an email for each enquiry: open the form → **Responses** → ⋮ → **Get email notifications for new responses**.
The form link and field IDs live in GOOGLE_FORM at the top of js/main.js. If you add, remove or rename questions in the Google Form, the entry.<id> values there must be updated.
Keep every question in the Google Form optional; the website validates the required fields itself.
## Editing projects
Project titles, locations and types are in `js/projects-data.js`. To add photos, place resized JPGs in `assets/img/projects/<project>/` and add entries to that project's `images` list.
