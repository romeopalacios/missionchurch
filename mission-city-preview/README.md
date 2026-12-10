# Mission City Church — redesign preview

Open `index.html` to preview. Upload the contents of this folder to a GitHub Pages repository to deploy.

## Preserved assets
- `assets/logo.png`: original logo provided by the user.
- `assets/sanctuary.jpeg`: original homepage sanctuary photo provided by the user.
- `assets/pastor.jpeg`: original pastor photograph provided by the user.

## Content and integration status
- All nine ministry sections and original site navigation destinations are linked from the redesigned page.
- Who We Are, Meet the Pastor, What to Expect, service times, and Give remain linked to the original site.
- The live YouTube and Podbean sermon page is linked and can be loaded inside an iframe on demand (subject to the original site's embedding policy).
- Podcast subscription currently links to the Podbean podcast home; the direct RSS XML URL was not verified and must be configured before calling it a direct RSS link.
- The YouTube and audio publishing systems have NOT been migrated or reimplemented as native automatic feeds. Doing so requires verified YouTube channel/playlist IDs and Podbean feed URL or API, plus CORS-compatible feed processing.
- The Give link points to the Acceptiva platform homepage, not a verified church-specific payment page; replace with the existing site's exact Give destination before production.
- Some original ministry pages could not be inspected; their cards link to plausible existing original-site paths, which should be tested before launch.
- This is a single-page front-end preview, not a complete multi-page content migration.
