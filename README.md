# Yadagiri Kuruva: Portfolio

A static portfolio site built with HTML5, CSS3 and vanilla JavaScript. No build step, no frameworks, no API keys.

```
yadagiri-portfolio/
├── index.html
├── style.css
├── script.js
├── robots.txt
├── sitemap.xml
├── vercel.json
├── README.md
└── assets/
    ├── images/      profile.webp, favicon.png, apple-touch-icon.png, og-image.png, project-1..9.webp (one workflow diagram per project)
    └── documents/   Yadagiri_Resume.pdf
```

## Run locally

Open `index.html` directly in a browser, or serve the folder (recommended):

```bash
cd yadagiri-portfolio
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to GitHub, then Vercel

1. Create an empty repository on GitHub, for example `yadagiri-portfolio`.
2. From the project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/k-yadagiri/yadagiri-portfolio.git
   git push -u origin main
   ```
3. Go to https://vercel.com/new, import the repository.
4. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Click **Deploy**.

Every `git push` to `main` redeploys automatically.

## After the first deploy: update the domain

The files use the placeholder domain `https://yadagiri-portfolio.vercel.app`. If Vercel gives you a different URL (or you add a custom domain), find and replace that string in:

- `index.html` (canonical, Open Graph, Twitter, JSON-LD)
- `sitemap.xml`
- `robots.txt`

Social previews need the absolute `og:image` URL to be correct. You can check them with a link preview tool after deploying.

## Updating content

- **Projects:** each project is an `<article class="project">` in `index.html`. Copy one, edit the text and links, and set `data-category` to `genai` or `ml` so the filter works.
- **Resume:** replace `assets/documents/Yadagiri_Resume.pdf` with the new file, keeping the same name.
- **Colors:** edit the variables at the top of `style.css` (`:root` for dark, `:root[data-theme="light"]` for light).
- **Photo:** replace `assets/images/profile.webp` (about 720 px wide works well).

## Features

- Dark charcoal theme with violet, blue and cyan gradient accents, glass cards, and a light theme toggle (remembered in the browser)
- Animated neural-network canvas and floating glass bubbles in the background (paused when the tab is hidden, static if the visitor prefers reduced motion)
- Responsive layout with a mobile menu
- Smooth scrolling, current-section highlighting, project filter
- Semantic HTML, skip link, visible keyboard focus, reduced-motion support
- SEO title and description, Open Graph and Twitter tags, JSON-LD, sitemap and robots.txt

## Fonts

Headings use Sora and body text uses DM Sans, loaded from Google Fonts with system-font fallbacks. Icons are inlined SVG, so there is no icon library to load.
