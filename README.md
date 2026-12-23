# Shabir Ahmad: Portfolio

Personal portfolio of Shabir Ahmad, an independent Android developer and 3D animator from Loralai, Balochistan, Pakistan.

**Live site:** https://shabir56.github.io/Shabir-Ahmad/

## Stack

Plain HTML, CSS and JavaScript. No frameworks and no build step, so the repository root is the site.

Design: code and animation are the same thing seen from two sides. The hero is a live 3D scene (three.js) with a mini
robot who runs in, waves and watches the ball; press him and he dances. Under every render lies its wireframe and its own source code, shown where the
pointer moves. Recursive, a typeface that runs from code font to cartoon font, does all the lettering. Without WebGL the
page shows the plain name and portrait.

```
index.html        page content and structure
style.css         design tokens (dark and light themes), layout, components
studio.js         the 3D scene, the robot, the look-underneath effect and the small objects
vendor/           three.js r188 (only the parts used, bundled), with its licence
script.js         theme toggle, mobile menu, active nav link, motion switch, menu playhead, heading letters, bubbles in the Bubbly section
assets/           portrait, project banners (WebP + JPEG fallback), Bumble intro video and poster, share picture, favicon
assets/robot/     the robot (made, rigged and animated in Meshy: walk, run, wave, dance) and a still picture of him
assets/fonts/     self-hosted fonts: Recursive (everything), Noto Naskh Arabic (Pashto)
adab/             the Pashtani Wolsi Adab web app (published from shabir56/My-apps, do not edit here)
.github/workflows/build.yml   unpacks site.zip into the repo if one is pushed
```

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

GitHub Pages serves the `main` branch from the repository root. Pushing to `main` publishes the site.

## Editing content

- **Text and links:** edit `index.html`. Each section has an `id` (`about`, `services`, `projects`, `skills`, `education`, `interests`, `contact`) that the navigation links to.
- **Colors and fonts:** change the variables at the top of `style.css`. The light theme is in `:root`, the dark theme in `:root[data-theme="dark"]`. Colors of the 3D objects are in `studio.js`.
- **Images:** add WebP versions next to the originals and reference them with a `<picture>` element, as the existing project cards do.
- **Animation:** `pose(frame)` in `studio.js` places every object for a given frame at 30 frames a second; frames 174 to 288 repeat. The scene measures the name and the portrait in the page, so it follows layout changes in `style.css`. 
- **Motion switch:** the switch in the header sets `data-motion` on the page and is remembered. It starts off for visitors whose device asks for reduced motion.
- **Robot:** `assets/robot/robot.glb` holds the model and its four motions. His face, badge and behaviour are in `studio.js`.
- **Share picture:** `assets/share.jpg` (1200 x 630) is what WhatsApp and Facebook show for the link.
- **Pashto words in English text:** wrap them in `<bdi lang="ps" dir="rtl">…</bdi>` so they keep their right-to-left order.
