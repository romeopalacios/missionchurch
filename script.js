const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('.menu');

function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close' : 'Menu';
}

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.getElementById('year').textContent = new Date().getFullYear();

const videoPlayer = document.getElementById('video-player');
if (videoPlayer) {
  const videoFrame = videoPlayer.querySelector('iframe');
  const loadVideo = document.getElementById('load-video');
  const videoTitle = document.getElementById('video-title');
  const videoLink = document.getElementById('video-link');
  const videos = [...document.querySelectorAll('[data-video]')];
  const moreVideos = document.getElementById('more-videos');

  function showVideo(source) {
    videoFrame.src = source;
    videoFrame.hidden = false;
    loadVideo.hidden = true;
  }

  if (window.matchMedia('(max-width: 800px)').matches) {
    loadVideo.hidden = false;
    loadVideo.addEventListener('click', () => {
      const source = new URL(videoFrame.dataset.src);
      source.searchParams.set('autoplay', '1');
      showVideo(source.href);
      videoFrame.focus({ preventScroll: true });
    });
  } else {
    showVideo(videoFrame.dataset.src);
  }

  const additionalVideos = videos.slice(4);
  additionalVideos.forEach(link => { link.parentElement.hidden = true; });
  moreVideos.hidden = additionalVideos.length === 0;
  moreVideos.addEventListener('click', () => {
    const expanded = moreVideos.getAttribute('aria-expanded') === 'false';
    additionalVideos.forEach(link => { link.parentElement.hidden = !expanded; });
    moreVideos.setAttribute('aria-expanded', String(expanded));
    moreVideos.textContent = expanded ? 'Show fewer videos' : 'Show more videos';
    if (expanded) additionalVideos[0].focus();
  });

  videos.forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    const title = link.querySelector('strong').textContent;
    videoTitle.textContent = title;
    videoFrame.title = title;
    showVideo(`https://www.youtube-nocookie.com/embed/${link.dataset.video}?autoplay=1`);
    videoLink.href = link.href;
    videos.forEach(video => video.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'true');
    videoPlayer.scrollIntoView({ block: 'start' });
    videoFrame.focus({ preventScroll: true });
  }));

  const episodePlayer = document.getElementById('episode-player');
  const episodeTitle = document.getElementById('episode-title');
  const search = document.getElementById('episode-search');
  const episodes = [...document.querySelectorAll('[data-audio]')];
  const empty = document.getElementById('episode-empty');
  const moreEpisodes = document.getElementById('more-episodes');
  const initialEpisodeCount = 5;

  function showEpisodes() {
    const query = search.value.trim().toLowerCase();
    const expanded = moreEpisodes.getAttribute('aria-expanded') === 'true';
    episodes.forEach((button, index) => {
      const matches = query ? button.textContent.toLowerCase().includes(query) : expanded || index < initialEpisodeCount;
      button.parentElement.hidden = !matches;
    });
    moreEpisodes.hidden = Boolean(query) || episodes.length <= initialEpisodeCount;
    empty.hidden = episodes.some(button => !button.parentElement.hidden);
  }

  episodes.forEach(button => button.addEventListener('click', () => {
    if (episodePlayer.src !== button.dataset.audio) {
      episodePlayer.src = button.dataset.audio;
      episodeTitle.textContent = button.querySelector('strong').textContent;
      episodes.forEach(episode => episode.removeAttribute('aria-current'));
      button.setAttribute('aria-current', 'true');
    }
    if (window.matchMedia('(max-width: 520px)').matches) {
      episodeTitle.scrollIntoView({ block: 'nearest' });
    }
    episodePlayer.play().catch(() => {
      // The native audio controls remain available if playback is interrupted.
    });
  }));

  search.addEventListener('input', showEpisodes);
  moreEpisodes.addEventListener('click', () => {
    const expanded = moreEpisodes.getAttribute('aria-expanded') === 'false';
    moreEpisodes.setAttribute('aria-expanded', String(expanded));
    moreEpisodes.textContent = expanded ? 'Show fewer episodes' : 'Show more episodes';
    showEpisodes();
    if (expanded) episodes[initialEpisodeCount].focus();
  });
  showEpisodes();
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

document.addEventListener('click', event => {
  if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
});

const heroPhoto = document.querySelector('.hero-shade');
if (heroPhoto) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function fadeHeroPhoto() {
    frame = 0;
    const progress = Math.min(1, Math.max(0, window.scrollY / heroPhoto.offsetHeight));
    heroPhoto.style.opacity = reducedMotion.matches ? '' : String(1 - progress * 0.85);
  }

  function scheduleHeroFade() {
    if (!frame) frame = window.requestAnimationFrame(fadeHeroPhoto);
  }

  window.addEventListener('scroll', scheduleHeroFade, { passive: true });
  window.addEventListener('resize', scheduleHeroFade);
  reducedMotion.addEventListener('change', scheduleHeroFade);
  scheduleHeroFade();
}

if ('IntersectionObserver' in window) {
  const phoneMotion = window.matchMedia('(max-width: 520px) and (prefers-reduced-motion: no-preference)');
  if (phoneMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('phone-fade');
          observer.unobserve(entry.target);
        }
      }
    });

    document.querySelectorAll('.home-links a, .gathering-list li, .ministry-card, .about-image').forEach(tile => {
      observer.observe(tile);
    });
  }
}
