# Mission City Church — redesign preview

Open `index.html` to preview. Upload the contents of this folder to a GitHub Pages repository to deploy.

## Preserved assets
- `assets/logo.png`: original logo provided by the user.
- `assets/sanctuary.jpeg`: original homepage sanctuary photo provided by the user.
- `assets/pastor.jpeg`: original pastor photograph provided by the user.

## Content and integration status
- The preview includes dedicated `pastor.html` and `location.html` pages, along with the church overview and nine ministry summaries on the homepage.
- The sermon section embeds YouTube videos and plays the church’s Podbean audio in a searchable episode list. The video and episode selections are maintained in `index.html`. The YouTube channel and full podcast archive link to the publishers for new releases.
- For YouTube playback during development, serve this directory over HTTP so the embed receives a referrer. For example, run `python3 -m http.server 8000` and open `http://localhost:8000`.
- The Giving section directs donors to the church’s Acceptiva form.
- This is a single-page front-end preview, not a complete multi-page content migration.
