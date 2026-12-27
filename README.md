# Varun U S • After Hours

The left laptop opens the personal profile. In Skills & Expertise, choose a handwritten branch or book to see the corresponding skills and project evidence. Use the eraser or Back to all skills to reset the board. Explore provides the same paths on narrow screens.

Edit src/skills.ts for the branch labels and verified project relationships. The public project allowlist in src/content.ts also needs updating when publishing a new project. The current build contains 11 projects. The original 13-project inventory in the older QA notes is historical.

Use Node 25.2.1 and npm 11.6.0 or a compatible current toolchain. From PowerShell in this directory run

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:5173/. Swipe left from the desk to the Achievement Wall, then left again to the Computer Science Corner. Swipe right from home to the Project Station, then again to the Professional Corner. Arrow keys and the location bar go directly in the named direction. Click physical objects, choose Explore or press H for the directory. The monitor opens the desktop. Select an SSD to load a project and choose Eject to return it. Escape also cancels loading. The location title opens the current section. Cycle lighting at lower left or use Settings. The static view is at /recruiter/.

## Production and tests

```powershell
npm.cmd run build
npm.cmd run preview -- --port 4173
```

In another terminal run

```powershell
npx.cmd playwright install chromium firefox webkit
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
node tests/static.mjs
node tests/room.mjs
node tests/books.mjs
node tests/refinement.mjs
node tests/profile-touch.mjs
node tests/browsers.mjs
```

The cross-engine smoke test needs installed Chrome and Edge. The primary suite writes screenshots and a contact sheet into docs. Use npx.cmd prettier --write src tests to format changes.

Deploy as a Vite static project on Vercel with npm ci, npm run build and output directory dist. Set SITE_URL in the build environment to the final HTTPS origin without a trailing slash. This supplies absolute sitemap and social preview URLs. Serve directory index files at the domain root. Deploy only dist. No server, secrets, analytics or paid API required.

## Editing

- Edit src/content.ts. Zod validates the profile and project list during the build. Each project needs a unique GitHub repository slug and display name. Use exact existing domain strings to share filters. Tags generate filters and determine priority. Stack terms separated by comma and space connect projects to skills. Supply evidence before adding optional metrics, images, ownership, architecture, dataset, challenge, limitations or a demo URL.
- The project archive, recruiter mode, terminal, direct routes and sitemap derive from that list. Keep the eight names in src/objects.ts matched to their projects. Each achievement uses a title, a vertical bar and its description. The seven wall locations follow list order. Edit the matching entry in src/achievements.json to attach a reviewed certificate path or exact LinkedIn post. Missing URLs must stay null. See LINKEDIN_POSTS_NEEDED.md.
- Add reviewed PDFs under public and map role labels to root-relative paths in profile.resumes. Never put private source files in public. Recheck visible text, annotations and metadata after redaction. redact.py documents the original one-off conversion and requires PyMuPDF and the original local PDF. It is separate from the build.
- Refresh src/activity.json manually from public GitHub issue and pull request pages. Check authorship, merge timestamp and visibility. Update the snapshot date in src/Portfolio.tsx. The site performs no runtime requests to GitHub.
- See [redesign and limitations](docs/REDESIGN.md), [asset register](docs/ASSETS-AFTER-HOURS.md), [measurements](docs/QA.md), [baseline](docs-before/review.jpg) and [visual review](docs/review.jpg).
"# portfolio" 
