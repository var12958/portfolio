# After Hours asset register

| Paths | Source and authorship | Terms |
| --- | --- | --- |
| public/city*.webp | OpenAI image generation for this project, rainy Indian city window, source exec-4c7e8e66-7bed-43b6-97c1-7ab1e13f2c9a.png | [OpenAI terms](https://openai.com/policies/terms-of-use/) |
| public/oak*.webp | Generated walnut worktop texture, source exec-0d35c6e5-f88d-4125-b3cf-4994f08c36c5.png | Same terms |
| public/wall*.webp | Generated plaster wall texture, source exec-403409bb-0782-488d-9b32-43a03e11cdc8.png | Same terms |
| public/dusk*.webp | Generated mountain sunset desktop wallpaper, source exec-be16c0b9-52af-4742-8937-2b8e3a9155d4.png | Same terms |
| src/room.ts, src/art.ts | Original parametric room, furniture, devices, print graphics, UI textures and illustrations | Project artwork |
| public/AI-ML.pdf | Varun U S, original résumé redacted for publication | Owner-supplied material |
| Lucide | [Lucide contributors](https://github.com/lucide-icons/lucide) | [ISC and MIT](https://github.com/lucide-icons/lucide/blob/main/LICENSE) |
| Three.js and its geometry helpers | [Three.js contributors](https://github.com/mrdoob/three.js) | [MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE) |

The generated PNG originals are in the local Codex generated_images session 01a2b1f9-64b4-7503-87b1-af90c02e9e93. WebP files are stored at native size and 880 px width. System fonts need no downloads. The old artwork is archived separately under docs-before/art. No assets or code were copied from the design reference.

## Rebuilding surfaces

The scene builds at runtime from TypeScript, with no DCC dependency. To replace an image, supply your own licensed landscape source and use Sharp with webp quality 93 at full size and an 880 px wide -low.webp version. Keep the sunset on the right for monitor text contrast. Run the production build and repeat screenshot checks. For a new selectable object create its group in room.ts, give it an action name in objects.ts and add the corresponding handler to main.tsx. The group transform is the camera focus anchor.
