# Aykhan Alakbarov: Personal Portfolio

Personal portfolio website built for **SITE 1101: Principles of Information Systems** at ADA University, using only HTML, CSS and vanilla JavaScript (no frameworks, no build step).

**Live site:** https://ayxan2008new.github.io/Personal-Website/

## Pages

| Page | File | Contents |
|------|------|----------|
| Home | `index.html` | Profile photo, introduction, animated "API response" card, selected projects |
| About | `about.html` | Bento grid: profile, olympiad medals, admission, interactive skills tabs, interests, goals |
| Projects | `projects.html` | Logic gates, Hour of Code and Robotics project cards with click-to-play videos |
| Aykhan's Sky | `game.html` | A small game about my background (see below) |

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

## Aykhan's Sky (the game)

`game.html` is a short, calm game about my background: 12 facts from my resume, played in five chapters. There is no timer and no way to lose: a wrong move only wiggles and gives a hint. Nothing is saved, so every page load starts a new game, and **Skip to resume** goes straight to the About page.

| Chapter | What you do |
|---------|-------------|
| 1. Light the Sky | Tap the 12 stars. Each one bursts into particles that form a logo, the logo plays a short animation, and a card shows the fact with a small picture. Related stars are joined by lines; when all 12 are lit they spell **AA** after a timeline and a skill-map finale. |
| 2. Connect the Dots | Join the four pairs of achievements that belong together. |
| 3. Time Travel | Put the seven dated facts into 2024, 2025 or 2026. |
| 4. Memory Orbit | Match orbiting logos with their facts, in two rounds of six. |
| 5. Build Aykhan | Six picture questions fill a silhouette, which then turns into my photo. |

- **Chapter map:** five planets with 1 to 3 stars each (more stars for fewer hints) and a "Galaxy explored" bar. Each planet opens when the previous one is finished.
- **Rewards:** a badge for every chapter (Stargazer, Connector, Time Traveller, Sharp Memory, Aykhan Expert), a Star Album whose cards turn from grey to coloured to holographic, and a secret 13th star after all five chapters.
- **Controls:** mouse, touch and keyboard everywhere. Every drag also works as tap-then-tap. Tapping the sky skips an animation.
- **Accessibility:** a live status line and card read out every step, and every picture has a text equivalent. With `prefers-reduced-motion` there are no particles, parallax, trails or orbit.
- **Sound:** optional chimes made with the Web Audio API, off by default.
- **Performance:** one shared `requestAnimationFrame` loop that pauses when the tab is hidden, and never more than 1,500 particles.

All game text comes from `js/data/resume-data.js` (`skyStars`, `skyLinks`, `skyThanks`). The code is in `js/game/`:

```
js/game/
├── game.js          # shell: screens, fact card, skipping, progress for this visit
├── sky.js           # night sky: parallax stars, nebula, moon, shooting stars, trails
├── particles.js     # star → particles → logo morph, spark bursts
├── transforms.js    # the 12 logo animations
├── visuals.js       # the small picture on each fact card
├── connections.js   # constellation lines, AA, and the finale
├── map.js           # chapter map
├── rewards.js       # badges, Star Album, secret star
└── chapters/
    ├── light-the-sky.js
    ├── connect-the-dots.js
    ├── time-travel.js
    ├── memory-orbit.js
    ├── build-aykhan.js
    └── interact.js  # shared drag / tap-tap / keyboard pairing
```

## Run locally

1. Clone the repository:
   ```bash
   git clone https://github.com/ayxan2008new/Personal-Website.git
   cd Personal-Website
   ```
2. Open `index.html` in a browser, **or** use the VS Code **Live Server** extension: right-click `index.html` and choose **Open with Live Server**.

## Deploy with GitHub Pages

1. Push the code to the `main` branch on GitHub.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Choose branch **main** and folder **/ (root)**, then click **Save**.
5. Wait 1–2 minutes. The site will be live at `https://ayxan2008new.github.io/Personal-Website/`.

## Editing content

- **GitHub links:** the profile and repository URLs are written directly in the HTML of each page (header, contact section and footer).
- **Adding a project:** copy one `<article class="project-card">` block in `projects.html` and change the id, the YouTube video ID (`href`, `data-video-id`, thumbnail `src`), the title, the text and the tags. Add a matching row to the "Selected work" list in `index.html`.
- **Skills:** edit the `.skill` items inside the tab panels in `about.html`.
- **Colours and fonts:** CSS variables at the top of `css/style.css`.

## Credits

- **Language logos** (`assets/icons/cpp.svg`, `c.svg`, `java.svg`, `python.svg`): [Devicon](https://devicon.dev/), MIT License. The licence is in `assets/icons/LICENSE-devicon.txt`.
- **All other icons** in `assets/icons/` (lyceum, medals, exam, key, door, EAPP, book, OOP, algorithms, problem solving) were drawn for this site. They are simple emblems, not official logos of any institution.

## Author

Aykhan Alakbarov, Computer Science student at ADA University, Baku
