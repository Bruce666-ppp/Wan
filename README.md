# Wan Boyang Portfolio

<p align="center">
  <a href="https://bruce666-ppp.github.io/Wan/"><strong>🌐 Visit Live Website · Explore Portfolio →</strong></a>
</p>

<p align="center">
  <a href="https://bruce666-ppp.github.io/Wan/">https://bruce666-ppp.github.io/Wan/</a>
</p>


Wan. is a static portfolio for Wan Boyang’s projects, research and technical experiments. Node.js 20 or later generates independent HTML pages for GitHub Pages. The site uses vanilla JavaScript and a locally hosted Space Grotesk font.

## Preview and test

Run these commands from the repository root.

```sh
npm ci
npm run build
npm run check
npm run preview
```

Open [the portfolio preview](http://127.0.0.1:4174/Wan/). Rebuild after source changes. The preview URL uses the same /Wan/ prefix as GitHub Pages. The preview server accepts an optional port through npm run preview -- 4175.

Install Playwright’s Chromium once with npx playwright install chromium. Then run npm test to build, check static output and run browser tests. Set WAN_BROWSER_CHANNEL to chrome or msedge to use a local browser installation. The tests cover navigation, filters, legacy routes, responsive layout, image decoding, contact form outcomes and axe accessibility rules. Contact tests intercept the existing Formspree endpoint locally to verify the form without sending a message.

## Source and content

| Path | Responsibility |
| --- | --- |
| content.json | Profile, education, research, publication, work filters and site links |
| content/projects/ | One public JSON record per project |
| content/media.json | Image paths, alternatives, captions and responsive variants |
| scripts/pages.mjs | Main pages and case-study sections |
| scripts/render.mjs | Shared page layout, navigation, images and cards |
| scripts/build.mjs | Static HTML, canonical routes, public assets and sitemap |
| styles.css and site.js | Design tokens, responsive styles, keyboard menu and Work filtering |
| contact-form.html and contact.js | The existing Formspree form, validation and status messages |
| scripts/check.mjs and tests/ | Static and browser regression checks |
| assets/ and assets/media/ | Original public portfolio assets and optimised project visuals |

Add a project record to content/projects/. Give it a unique id and slug, a collection of work or lab, a display order, a category, a project type, tags, a summary, a role, contributions and sections. Include decision, evidence and next for the case summary. Use cardContribution for the personal work highlighted in the card. A project with an associated cover uses an ID in content/media.json. Set featured to true to include it on Home. Keep collection and slug stable because they determine the public URL. The directories object in content.json controls membership and display order in Featured Work, Selected Work, Skill Lab and Video Lab. Each listed ID belongs to exactly one directory. Home uses the separate featured flag and project order. An omitted project keeps its case page and sitemap entry. Set unlisted for a public noindex page outside the sitemap.

Skill and video directories live at /Wan/lab/skills/ and /Wan/lab/videos/. The original skill and film case pages keep their /Wan/work/ URLs. For a skill, usageLink can name a section ID in its case study. Verify live and source links before publication.

PersonaLab uses a capture of its public homepage. Competition-Explorer uses docs/discover.png from its repository, where the app is now called Opportunity Explorer.

Set cv in content.json to a public CV PDF under assets/ to enable the download on Home and About. Leave it null until the CV is available. The legacy PolyBand PDF is excluded from the site because its cover conflicts with the team credit.

For images, add a descriptive alternative and intrinsic dimensions. Use source-appropriate WebP variants and provide a caption when a visual needs context. A media entry can point to a larger original for inspection. Gallery and section image lists use these media IDs. The build copies page-referenced media and a small allowlist of originally published assets into dist/. Digital Self has a text-based public case study and no bundled project data.

The new case studies use WebP versions of screenshots from sign-madness/docs, WarpGo/docs, QingToDo/site/assets/screens and Quadrotor-Motion-Planning/docs, plus example plots from uav-motion-planning-skill/assets. The coverSet array groups multiple screenshots in a single cover. The coverImage field still identifies the primary sharing image.

Earlier project media is drawn from the original Wan portfolio, the KneeUp showcase and its documented captures, the Pico public interface, the Cargo Commander in-game gallery, the Calmpa project archive, and the MetroLab in-game gallery. Photograph and rendering captions describe what is shown. MetroLab map sources and their terms are documented in its data guide. Space Grotesk is bundled with its SIL Open Font License. [KneeUp](https://github.com/Bruce666-ppp/KneeUp) · [Pico](https://github.com/Bruce666-ppp/PICO-Pet-AI) · [Cargo Commander](https://github.com/Bruce666-ppp/Cargo-Commander) · [Calmpa](https://github.com/Bruce666-ppp/Calmpa) · [MetroLab data and licensing](https://github.com/Bruce666-ppp/MetroLab/blob/main/docs/HONG-KONG-DATA.md)

## GitHub Pages

The production workflow builds and publishes dist/ from main. Repository Settings → Pages continues to use GitHub Actions as the source. Pull-request validation runs npm test and uploads a wan-portfolio-preview artifact for review. The preview artifact uses the /Wan/ subpath and can be extracted into dist/ in a checkout before running the local preview server. The canonical route is [the production portfolio](https://bruce666-ppp.github.io/Wan/).

The original about.html, contact.html, kneeup.html, torras.html and polyband.html URLs remain available. The Pico case study is at [work/pico/](https://bruce666-ppp.github.io/Wan/work/pico/) and also renders at its legacy path work/pawthfinder/. Legacy pages point to their canonical URLs and carry a noindex directive. The build serves each project from its own HTML file so it can be opened and refreshed directly.

Network 101 uses responsive copies of the poster from the [film repository](https://github.com/Bruce666-ppp/network-101-animation). The media retains its original rights. The case describes the released work without assigning individual production credits.
