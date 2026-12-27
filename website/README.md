# Personal website

Static portfolio for Sourish Mudumby Venugopal. All runtime dependencies are vendored locally, so no package installation, CDN or external rendering services are required.

## Preview

Open website/index.html directly in Chrome, Edge or another browser. The site supports clean directory routes on ordinary static hosting.

From the workspace root:

```powershell
node website/build.mjs
node website/verify.mjs
python -m http.server 8765 --directory website
```

Open http://localhost:8765 if local networking is available.

## Edit

- content.mjs contains project descriptions, categories, links and limitations.
- build.mjs composes the static pages, research and experience sections.
- style.css contains the shared responsive visual system.
- cinema.js creates the real WebGL sculpture using Three.js r169, procedural ribbon geometry, environmental reflections, lighting, four collection modes, rotation controls, reduced-motion support and offscreen render pausing.
- cinema.css defines the full-bleed cinematic design and responsive layout.
- atlas.js provides a Canvas fallback for browsers without WebGL.
- vendor/three.global.min.js is the official cached Three.js r169 module with its exports wrapped into a local classic-script namespace for direct file previews; vendor/THREE-LICENSE.txt preserves its MIT license.
- surface.js and surface.css contain the computed height-field and illustrative ranking interaction.
- site.js handles the archive filter and local-file navigation.

Regenerate and verify after changing content. Publish the contents of the website directory to a static host. The lab research description intentionally limits public content to general research themes. Unpublished manuscript files, identifying details, methods and results must not be included.

The portfolio is intentionally independent of live APIs and CDN assets. Project-local reference skills and source-license documentation are in docs/design-skills/ outside the website.
