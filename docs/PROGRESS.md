# Development record • 26 December 2026

This is the archived baseline. See [After Hours](REDESIGN.md) for the redesign and remaining work.

## Scope and source review

The central requirement is an explorable workspace with an equally complete conventional route. [Felix Rieseberg’s portfolio](https://felixrieseberg.com/?room=1) served a static fallback to the research client. Its physical desk navigation and alternate reading mode informed the design. Live reference camera behavior could not be verified.

The project directory began empty. The requested AI résumé was found in Downloads. It supports education, skills, EDC, seven recognition notes and three featured projects. Metrics are résumé snapshots and may differ from current repository versions. Profile links come from the brief. The résumé links to the generic LeetCode homepage. No verified personal LeetCode, Kaggle, headshot, award scans or publications are included. Only the reviewed AI résumé has been prepared for public download. Other local CV variants still need currency and privacy review.

Reviewed [public repository metadata](https://github.com/var12958?tab=repositories), README files, Statistella dashboard code and Carrom Empire design notes. Thirteen projects are listed. Secondary entries describe public scope without making sole-authorship or completion claims. Tribunal is a fork. External submissions are a selected dated snapshot. FOCAL, QUANTRESEARCH, Hadoop E-commerce Analytics and Healthcare Monitoring Database lack sufficient reviewed evidence for a case study. Unverified personal details and confidential technical material remain excluded.

## Implementation

React and strict TypeScript handle input, a single active desktop window, dialogs and portfolio content. Vite pre-renders HTML with React on the build machine. The recruiter route avoids loading Three.js. Zod validates the shared data. The terminal only dispatches predefined content commands.

Blender was unavailable. The scene uses five adjoining textured planes in a shared Three.js coordinate system at 60-degree intervals, a rotating perspective camera and off-center zoom. Baked imagery emphasizes walnut, amber reading lights and blue-hour windows. A low-resolution CSS backdrop keeps all controls usable without WebGL. Auto graphics adjusts the drawing buffer using hardware concurrency, device pixel ratio and sampled frame delays. Fixed settings control resolution and texture selection.

## Remaining work

The room uses photographic projections. Seams can be visible while turning. Objects have fixed viewpoints, with no independent mesh geometry, true depth parallax, physically based relighting or real-time reflections. Lighting presets use color treatments, masking and a rain overlay. The illustrated clock is static. The desktop has a single navigation stack. Audio is omitted. Project screenshots and live demos require reviewed source material. The BEAST walkthrough is simulated. The contact links use email and public profiles. No release was published.

Future work should begin with a matched architectural model, independently selectable objects and a hardware performance pass. See PERFORMANCE.md for test limits. Configure SITE_URL before publishing.
