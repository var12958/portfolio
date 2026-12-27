# Production evaluation

This is the archived baseline. See [After Hours validation](QA.md) for current results.

Test host was Windows with Node 25.2.1. Vite 8.4.6 built the TypeScript project, then React pre-rendered the home, recruiter and 13 project routes. The test server runs at localhost port 4173.

| Resource | Build size | gzip |
| --- | ---: | ---: |
| Initial client JS | 333.50 kB | 104.19 kB |
| Lazy Three.js camera | 537.95 kB | 133.29 kB |
| CSS | 8.43 kB | 3.07 kB |

Vite warns that the camera bundle exceeds 500 kB. The static recruiter entry does not import the camera at runtime. Room textures are WebP. The workspace preview is 56 kB and the full version 339 kB. Full-size adjacent images load after the initial texture. Visited views remain in memory until disposal. No continuous WebGL render loop runs while the room is still.

## Measurements and limits

Headless Chromium with software WebGL permitted, 1366 × 768, Auto quality. The Playwright harness sampled requestAnimationFrame callbacks across a drag from the desk to the wall, including settling and screenshot time. Early samples yielded 30 and 19 callbacks per second. After changing Auto to lower resolution after four frame intervals above 29 ms, a repeat yielded 29 per second. These are short scheduling samples including idle time. They do not establish sustained GPU throughput or prove an improvement. The desktop goal of 60 FPS remains unverified and the observed samples fall short. Mobile viewport emulation cannot establish 30 FPS on phones. No dedicated RTX measurement, prolonged memory soak, physical mobile or throttled-network benchmark was performed.

## Reproduction

Follow the preview commands in README. Run npm test for Chromium, node tests/static.mjs for generated HTML, and node tests/browsers.mjs for cross-engine smoke checks. Review docs/review.jpg alongside the individual screenshots. The main suite exercises drag destinations, navigation, settings, desktop, terminal, filtering, PDF availability, direct routes and failure to create a WebGL context. Test sizes include 1366×768, 1920×1080, 2560×1440, 1280×720, 1024×768, 768×1024, 844×390, 390×844 and 360×640.

Before release, sample frame time during motion on real devices, inspect memory over repeated tours and verify the PDF viewer in mobile browsers. Some browsers open PDFs in an external reader. Direct open and download links remain available.

The final production run passed 23 Chromium captures and the static HTML assertions. Its short frame sample was 26 callbacks per second. Chrome, Edge, Firefox and Playwright WebKit each passed the mobile desktop, back navigation and recruiter smoke flow. Chrome and Edge additionally exercised touch drag and the left arrow. An extra concurrent Edge run timed out waiting 12 seconds for the workspace. The test timeout was subsequently raised to 30 seconds. The cause remains unconfirmed. WebKit coverage does not establish native Safari behavior.
