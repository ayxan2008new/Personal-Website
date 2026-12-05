# Aykhan Alakbarov: Personal Portfolio

Personal portfolio website built for **SITE 1101: Principles of Information Systems** at ADA University, using only HTML, CSS and vanilla JavaScript (no frameworks, no build step).

**Live site:** https://YOUR-USERNAME.github.io/YOUR-REPO/

## Pages

| Page | File | Contents |
|------|------|----------|
| Home | `index.html` | Profile photo, introduction, animated "API response" card, selected projects |
| About | `about.html` | Bento grid: profile, olympiad medals, admission, interactive skills tabs, interests, goals |
| Projects | `projects.html` | Logic gates, Hour of Code and Robotics project cards with click-to-play videos |

Every page shares the same header and navigation (Home, About, Projects, Contact), a contact section and a footer.

## Folder structure

```
.
├── index.html            # Home page
├── about.html            # About page
├── projects.html         # Projects page
├── css/
│   └── style.css         # All styles; design tokens (colours, fonts) at the top
├── js/
│   └── main.js           # All interactivity (see below)
├── assets/
│   ├── favicon.svg
│   └── images/
│       ├── profile.jpg   # Hero photo
│       └── avatar.jpg    # Cropped face for the About page
└── README.md
```

## Features

- **Design:** dark editorial theme using Geist, Geist Mono and Instrument Serif (Google Fonts)
- **Responsive:** layouts for desktop, tablet and mobile, built with CSS Grid and Flexbox
- **Interactions** (`js/main.js`):
  - mobile menu with an animated toggle (Escape or clicking outside closes it)
  - header border appears on scroll
  - sections fade in as they scroll into view
  - a typing animation for the hero's "API response" card
  - accessible skills tabs that also work with arrow keys, Home and End
  - a soft spotlight that follows the cursor on cards
  - click-to-play YouTube videos (the player loads only on click)
  - a copy-email button
- **Accessibility:** skip link, semantic landmarks, alt text, visible focus outlines, `aria-current` on the active page, ARIA tabs, and full support for `prefers-reduced-motion`. Content stays visible without JavaScript.

## Run locally

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
   cd YOUR-REPO
   ```
2. Open `index.html` in a browser, **or** use the VS Code **Live Server** extension: right-click `index.html` and choose **Open with Live Server**.

## Deploy with GitHub Pages

1. Push the code to the `main` branch on GitHub.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Choose branch **main** and folder **/ (root)**, then click **Save**.
5. Wait 1–2 minutes. The site will be live at `https://YOUR-USERNAME.github.io/YOUR-REPO/`.

## Editing content

- **GitHub links:** the GitHub buttons stay hidden until a URL is known. On GitHub Pages they are detected automatically from the site address. To set them manually, edit `const GITHUB = { user: "", repo: "" };` at the top of `js/main.js`.
- **Adding a project:** copy one `<article class="project-card">` block in `projects.html` and change the id, the YouTube video ID (`href`, `data-video-id`, thumbnail `src`), the title, the text and the tags. Add a matching row to the "Selected work" list in `index.html`.
- **Skills:** edit the `.skill` items inside the tab panels in `about.html`.
- **Colours and fonts:** CSS variables at the top of `css/style.css`.

## Author

Aykhan Alakbarov, Computer Science student at ADA University, Baku
