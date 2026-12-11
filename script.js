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
  const drone = heroPhoto.querySelector('.hero-drone');
  const skipVideo = document.querySelector('.hero-video-skip');
  let frame = 0;

  if (drone && skipVideo && !reducedMotion.matches && !navigator.connection?.saveData) {
    function showSanctuaryPhoto() {
      drone.removeEventListener('timeupdate', dissolveBeforeEnd);
      heroPhoto.classList.remove('drone-playing');
      if (document.activeElement === skipVideo) {
        document.querySelector('.hero .primary').focus({ preventScroll: true });
      }
      skipVideo.hidden = true;
    }

    function dissolveBeforeEnd() {
      // Leave room for the two-second CSS dissolve between playback updates.
      if (drone.duration - drone.currentTime <= 2.3) showSanctuaryPhoto();
    }

    drone.addEventListener('playing', () => {
      heroPhoto.classList.add('drone-playing');
      skipVideo.hidden = false;
      drone.addEventListener('timeupdate', dissolveBeforeEnd);
    }, { once: true });
    skipVideo.addEventListener('click', () => {
      drone.pause();
      showSanctuaryPhoto();
    });
    drone.addEventListener('ended', showSanctuaryPhoto);
    drone.addEventListener('error', showSanctuaryPhoto);
    reducedMotion.addEventListener('change', () => {
      if (!reducedMotion.matches) return;
      drone.pause();
      showSanctuaryPhoto();
    });
    drone.src = drone.dataset.src;
    drone.play().catch(showSanctuaryPhoto);
  }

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
  const observer = new IntersectionObserver(entries => {
    for (const { target, intersectionRatio } of entries) {
      target.style.setProperty('--phone-scroll-opacity', String(0.5 + intersectionRatio * 0.5));
    }
  }, {
    rootMargin: '-48px 0px -48px',
    threshold: Array.from({ length: 21 }, (_, index) => index / 20),
  });

  document.querySelectorAll('.home-links a, .gathering-list li, .ministry-card, .about-image').forEach(tile => {
    tile.classList.add('phone-fade');
    observer.observe(tile);
  });
}
