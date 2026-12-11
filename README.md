# Mission City Church — redesign preview

Open `index.html` to preview. Upload the contents of this folder to a GitHub Pages repository to deploy.

## Preserved assets
- `assets/logo.png`: original logo provided by the user.
- `assets/sanctuary.jpeg`: original homepage sanctuary photo provided by the user.
- `assets/pastor.jpeg`: original pastor photograph provided by the user.

## Content and integration status
- The preview includes dedicated `pastor.html` and `location.html` pages, along with the church overview and nine ministry summaries on the homepage.
- The sermon section embeds YouTube videos and plays the church’s Podbean audio in a searchable episode list. GitHub Actions refreshes the published homepage from Podbean RSS and the church’s YouTube feed twice daily and on pushes to `main`. The workflow skips Shorts in the video feed. If YouTube’s feed is unavailable, the player shows the channel’s official uploads playlist. If Podbean is unavailable, GitHub Pages continues serving the previous deployment. The homepage also links to both publishers’ archives.
- For YouTube playback during development, serve this directory over HTTP so the embed receives a referrer. For example, run `python3 -m http.server 8000` and open `http://localhost:8000`.
- The Giving section directs donors to the church’s Acceptiva form.
- This is a single-page front-end preview, not a complete multi-page content migration.
