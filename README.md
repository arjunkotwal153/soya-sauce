<div align="center">
  <img src="./assets/helioco-showcase.svg" alt="Animated 3D-style Helio & Co. hot sauce bottle" width="100%">
  <br>
  <h1>☀️ HELIO &amp; CO. — SOLAR HOT SAUCE</h1>
  <p><strong>A sun-warmed, scroll-led landing page for small-batch heat.</strong></p>
  <p>
    <img alt="Three.js" src="https://img.shields.io/badge/Three.js-160.0-111111?style=for-the-badge&logo=threedotjs&logoColor=white">
    <img alt="Vanilla JavaScript" src="https://img.shields.io/badge/Vanilla-JavaScript-f0c84b?style=for-the-badge&logo=javascript&logoColor=14120b">
    <img alt="Responsive" src="https://img.shields.io/badge/Layout-Responsive-e6c254?style=for-the-badge&logo=googlechrome&logoColor=14120b">
  </p>
  <p><em>Made by <strong>Kamlesh Singh Kotwal</strong></em></p>
</div>

---

### ✦ The experience

Four full-screen scenes roll behind a glass bottle built from 3D geometry. Scroll to follow its changing pose, watch the printed label roll into view, and tap the giant flavour name to move between **SOLAR** and **FLARE** through a liquid-inspired wipe.

| ☀️ SOLAR | 🔥 FLARE |
|:---:|:---:|
| Slow-building red-orange heat | Bright, golden habanero warmth |
| Mustard on deep charcoal | Deep charcoal on sunlit mustard |
| A signature sauce for the slow burn | A louder, sunnier finish |

### ◈ Highlights

- **A dimensional bottle** — lathed glass and sauce, a sculpted wax cap, a curved label, studio reflections and a soft shadow.
- **Liquid flavour change** — an S-bending shader wipe, matching bottle exit/entrance, label swap and colour changes.
- **Scroll-responsive scenes** — four canvas-rendered sections, floating ingredient art and a bottle pose that follows scroll in either direction.
- **Responsive by design** — desktop composition plus a purpose-built 390 × 844 mobile layout.
- **Motion with a choice** — reduced-motion preferences disable Lenis, autoplay and idle movement.
- **Graceful fallback** — if WebGL is unavailable, the page displays a lightweight 2D bottle illustration instead.

### ⌘ Run locally

This project uses browser ES modules and remote assets, so open it through a local HTTP server (not `file://`).

```bash
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000). No build step or npm install is needed.

### 🗂 Project files

```text
.
├── index.html                 # Semantic page structure and CDN import map
├── styles.css                 # Layout, front-layer controls and reduced-motion styles
├── script.js                  # Three.js scene, bottle, scroll and flavour transition
├── assets/
│   ├── fonts/                  # Self-hosted latin WOFF2 fonts + OFL licenses
│   └── helioco-showcase.svg   # Animated README bottle illustration
└── README.md
```

### 🧰 Built with

Three.js **0.160.0** · Lenis **1.1.13** · WebGL · Canvas 2D · CSS · Anton · Newsreader · Archivo Narrow

The latin Anton, Newsreader and Archivo Narrow font files are self-hosted under `assets/fonts/` (with their SIL Open Font License notices). Scene artwork and the JS libraries are loaded from the external URLs in `script.js` and `index.html`, so an internet connection is needed for the full visual experience. The 2D fallback keeps the page usable if WebGL cannot start.

---

<div align="center">
  <strong>Real chillies. Small batches. A slow build that stays with you.</strong>
  <br><br>
  <sub>Designed &amp; built by Kamlesh Singh Kotwal · HELIO &amp; CO.</sub>
</div>
