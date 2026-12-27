# Reviewed design skill references

The following MIT-licensed skill instructions were reviewed through the GitHub connector and copied into this repository for explicit task-context loading. Native Codex skill auto-discovery has **not** been enabled: this environment makes the usual `.agents/skills/` location read-only. No third-party installer, browser download, global tooling, scripts, demo code, or runtime dependencies were executed or installed. These are a selective documentation-only snapshot, not a complete upstream clone. Documentation links to omitted demos, assets, scripts, and additional skills may be followed upstream if needed.

## Source manifest

| Repository | Original path | Git blob SHA |
|---|---|---|
| MengTo/skills | [agent-skills/ui/no-ai-design-slop/SKILL.md](https://github.com/MengTo/Skills/blob/main/agent-skills/ui/no-ai-design-slop/SKILL.md) | `1562176afd7130e4568409203f459074cea09bdf` |
| MengTo/skills | [agent-skills/3d/interactive-topography/SKILL.md](https://github.com/MengTo/Skills/blob/main/agent-skills/3d/interactive-topography/SKILL.md) | `bdb80002e968d7f89f1d5f605e08927cda83970b` |
| MengTo/skills | [agent-skills/web-design/align-diagonal-guides/SKILL.md](https://github.com/MengTo/Skills/blob/main/agent-skills/web-design/align-diagonal-guides/SKILL.md) | `7893b0cc85eede86fb46a4044a5531e147c034bd` |
| Moh4696/open-3d-skills | [skills/threejs-scene/SKILL.md](https://github.com/Moh4696/open-3d-skills/blob/main/skills/threejs-scene/SKILL.md) | `2eb7d2d7ffbce731a3a6846b657438c3e9d713f3` |
| Moh4696/open-3d-skills | [skills/site-check/SKILL.md](https://github.com/Moh4696/open-3d-skills/blob/main/skills/site-check/SKILL.md) | `690c34924e9e2c037c5556b8f890034b39e34cb1` |
| cesartevisual/threejs-skills | [skills/threejs-web/SKILL.md](https://github.com/cesartevisual/threejs-skills/blob/main/skills/threejs-web/SKILL.md) | `6968a69d94d841bfe6508b810b35248039bd8742` |
| cesartevisual/threejs-skills | [skills/threejs-accessibility/SKILL.md](https://github.com/cesartevisual/threejs-skills/blob/main/skills/threejs-accessibility/SKILL.md) | `59af4db628d124a371334e47e6f9a46945bd8c5f` |
| cesartevisual/threejs-skills | [skills/threejs-performance/SKILL.md](https://github.com/cesartevisual/threejs-skills/blob/main/skills/threejs-performance/SKILL.md) | `b04e1155eff5c4f6350056e9a59f213c88ce68ea` |
| MengTo/skills | [LICENSE](https://github.com/MengTo/Skills/blob/main/LICENSE) | `b3a5f823a69b4b010f92930ac09e8a776daf65c6` |
| MengTo/skills | [agent-skills/ui/no-ai-design-slop/ARTICLE.md](https://github.com/MengTo/Skills/blob/main/agent-skills/ui/no-ai-design-slop/ARTICLE.md) | `c25445fb2470218763e3d4a4bf7dbedc43f721c3` |
| Moh4696/open-3d-skills | [LICENSE](https://github.com/Moh4696/open-3d-skills/blob/main/LICENSE) | `bb43009054187c306fc88ead35a7621f08c2fecf` |
| Moh4696/open-3d-skills | [skills/threejs-scene/references/lighting.md](https://github.com/Moh4696/open-3d-skills/blob/main/skills/threejs-scene/references/lighting.md) | `c614dcc801b588b458efe5fee0a148355e97246d` |
| Moh4696/open-3d-skills | [skills/threejs-scene/references/geometry.md](https://github.com/Moh4696/open-3d-skills/blob/main/skills/threejs-scene/references/geometry.md) | `1371d5df867c5b320ef6874a8efb3725c3f340e4` |
| Moh4696/open-3d-skills | [skills/threejs-scene/references/shaders.md](https://github.com/Moh4696/open-3d-skills/blob/main/skills/threejs-scene/references/shaders.md) | `adfc674eb07cb00cee73e3b483f644e076bf7835` |
| Moh4696/open-3d-skills | [skills/threejs-scene/references/performance.md](https://github.com/Moh4696/open-3d-skills/blob/main/skills/threejs-scene/references/performance.md) | `039b70cfa9fad2e6a7188ca8c09d8bae474a309d` |
| cesartevisual/threejs-skills | [LICENSE](https://github.com/cesartevisual/threejs-skills/blob/main/LICENSE) | `2c00f97d1600825cc1bb4432105200d1c5b40981` |
| cesartevisual/threejs-skills | [skills/threejs-web/references/routing.md](https://github.com/cesartevisual/threejs-skills/blob/main/skills/threejs-web/references/routing.md) | `86a62598284785271ae4611042b88897c6a1927b` |
| cesartevisual/threejs-skills | [skills/threejs-performance/references/profile.md](https://github.com/cesartevisual/threejs-skills/blob/main/skills/threejs-performance/references/profile.md) | `d7e79cc8e2b972468d0fba752ab059a5d179b040` |

## Application in this portfolio

- MengTo: one coherent graphic concept, typography-led design hierarchy, no decorative filler, no invented metrics, mathematical contour methods from a reproducible height field, restrained visual guides aligned to content.
- Open 3D Skills: procedural geometry and simple physical lighting; limit pixel density, pause idle rendering, test screenshots and real responsive states. Do not use its heavier sky, bloom, and ambient-occlusion starter automatically; they are unnecessary for a mathematical surface. Site check principles can be applied manually using actual available browser tools, without running the upstream installer or script.
- Three.js Skills: keep the existing stack, use semantic HTML independent of graphics, implement keyboard/reduced-motion/static fallbacks, and track canvas resources and listeners. Prefer minimal geometry, no external model assets and render only on demand.

## Cinematic redesign

The updated portfolio now applies the selected 3D scene references directly using the vendored Three.js r169 runtime, procedural thickened ribbon meshes, physical materials, a generated environment map, camera motion, collection-specific scene presets, explicit play/pause and reduced-motion support, capped pixel density, offscreen rendering suspension, and browser-checked desktop and mobile layouts. No upstream installer or unreviewed script was executed. The skill documents remain project-local rather than auto-discoverable native skills.
