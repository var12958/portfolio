# After Hours validation

## Browser and build checks

- Chrome, Edge, Firefox and Playwright WebKit passed the mobile application and navigation smoke flow. Chrome and Edge also exercised a leftward touch swipe and right-arrow return. The pointer test passed direct SSD selection, cancellation, reinsertion, ejection, achievement selection, lamp picking and monitor opening. Its first lamp coordinate missed the shade. The repeat used a point inside the visible shade.

- The original production build and 23-view Chromium baseline passed. [Before](../docs-before/review.jpg) and [after](review.jpg) use the same content and viewport set.
- Strict TypeScript, Oxlint, Vite production bundling and generated HTML assertions passed. Static HTML covers the recruiter route, 13 project routes, résumé and public contact links. The project build occupies about 2.45 MB across 29 files. The lazy Three.js chunk is 594.80 kB, 152.31 kB gzip. The main application script is about 106 kB gzip. Vite reports a large-chunk warning.
- The first production screenshot run timed out on the recruiter capture after toggling graphics presets. The software renderer now avoids shadow passes and continuous decorative rendering. Low and software paths also use Lambert shading. The screenshot timeout was raised from 20 to 45 seconds. The next full run passed all 24 captures.
- The primary Playwright test checks all four swipe destinations, a linked achievement fallback, SSD insertion and ejection, filters, terminal output, desktop navigation, PDF response, light changes, graphics settings, mobile screens and WebGL failure. The object directory test exercised 38 menu actions including the eight SSDs, seven achievement links, browser-side neural computation and résumé download.
- Screenshots cover 1366×768, 1920×1080, 2560×1440, 1280×720, 1024×768, 768×1024, 844×390, 390×844 and 360×640. Visual review led to revised camera heights, closing the room perimeter, sharper display textures, clearer keyboard detail and better separation between adjacent zones. Earlier design passes are in pass0.jpg through pass4.jpg.
- Use the README commands with preview on port 4173. The browser suites require Playwright and installed browser engines. Run node tests/picking.mjs for pointer selection and cancelled drive insertion.

## Performance interpretation

The first headless Chromium sample at 1366×768 measured about 4 animation callbacks per second, with a 7.0 s test observation time and 18.2 MB reported JavaScript heap. The lighter software path sampled 7 per second with a 9.0 s observation time, 12.7 MB JS heap, 119 main-pass draw calls and 13 textures at the sampling instant. The observation includes page navigation, test scheduling and an intentional 1.4 s wait after the first scene frame. It is not a first-paint measurement. The callback sample includes camera motion, screenshot time and idle periods. These figures show significant headless limitations and variable load. They do not establish an improvement in hardware rendering speed.

At 1080×640 the initial workstation review reported 475 calls. Instancing keycaps and merging static parts reduced that to 208 at the same viewport before a further camera adjustment. Culling changes the count by location. The 119-call production reading used a different aspect ratio.

No physical phone, native Safari, dedicated RTX benchmark, GPU memory measurement or long-duration memory soak has been completed. High and Ultra on software WebGL retain the software safety limits. The hardware target of 60 FPS is unverified. Keep the static recruiter route available.
