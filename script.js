document.addEventListener('DOMContentLoaded', () => {
  /* ==================== PHOTOREALISTIC BEACH SCROLL-PARALLAX ENGINE ==================== */
  const scrimEl = document.getElementById('scene-scrim');
  let ticking = false;

  function updateParallax() {
    ticking = false;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const raw = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

    // Transición suave de noche profunda arriba -> amanecer y playa realista soleada abajo
    const easedPct = Math.pow(raw, 2.0) * 100;
    const zoomScale = 1.08 - raw * 0.08;

    document.documentElement.style.setProperty('--bg-scroll-y', `${easedPct.toFixed(2)}%`);
    document.documentElement.style.setProperty('--bg-scale', zoomScale.toFixed(4));

    if (scrimEl) {
      const scrimOpacity = Math.max(0.18, 0.9 - Math.pow(raw, 1.35) * 0.72);
      scrimEl.style.opacity = scrimOpacity.toFixed(3);
    }
  }

  function requestParallax() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateParallax);
    }
  }

  updateParallax();
  window.addEventListener('scroll', requestParallax, { passive: true });
  window.addEventListener('resize', requestParallax);

  /* ==================== SECTION REVEAL ANIMATION ON SCROLL ==================== */
  const fullSections = Array.from(document.querySelectorAll('.section-full'));
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    fullSections.forEach((sec, idx) => {
      if (idx > 0) sec.classList.add('is-pending');
    });

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.14 }
    );

    fullSections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ==================== YOUTUBE SONG PLAYER (DIOMEDES DÍAZ) ==================== */
  const musicBtn = document.getElementById('music-toggle-btn');
  const musicLabel = document.getElementById('music-btn-label');
  let ytPlayer = null;
  let isPlaying = false;
  let pendingPlay = false;

  const ytScript = document.createElement('script');
  ytScript.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(ytScript);

  window.onYouTubeIframeAPIReady = () => {
    ytPlayer = new YT.Player('yt-player-container', {
      height: '1',
      width: '1',
      videoId: 'YJ84U_30GRM',
      playerVars: {
        autoplay: 0,
        loop: 1,
        playlist: 'YJ84U_30GRM',
        playsinline: 1,
      },
      events: {
        onReady: () => {
          if (pendingPlay) {
            ytPlayer.playVideo();
            pendingPlay = false;
          }
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.PLAYING) {
            isPlaying = true;
            musicBtn.classList.add('is-playing');
            musicBtn.setAttribute('aria-pressed', 'true');
            musicLabel.textContent = 'Pausar canción';
          } else if (
            event.data === YT.PlayerState.PAUSED ||
            event.data === YT.PlayerState.ENDED
          ) {
            isPlaying = false;
            musicBtn.classList.remove('is-playing');
            musicBtn.setAttribute('aria-pressed', 'false');
            musicLabel.textContent = '🎵 Escuchar canción';
          }
        },
      },
    });
  };

  musicBtn.addEventListener('click', () => {
    if (!ytPlayer || typeof ytPlayer.playVideo !== 'function') {
      pendingPlay = true;
      musicLabel.textContent = 'Cargando canción...';
      return;
    }
    if (isPlaying) {
      ytPlayer.pauseVideo();
    } else {
      ytPlayer.playVideo();
    }
  });

  /* ==================== CONFETTI (MORNING CREAM, GOLD & MINT) ==================== */
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  const palette = ['#F3D9A4', '#E8F2D3', '#96C2AC', '#6FA89B', '#FFFFFF'];

  let particles = [];
  let animationFrameId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function launchConfetti(count = 70) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 70,
        size: 5 + Math.random() * 6,
        color: palette[Math.floor(Math.random() * palette.length)],
        vx: (Math.random() - 0.5) * 4.5,
        vy: 2.5 + Math.random() * 4.5,
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 8,
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
        opacity: 1,
      });
    }

    if (!animationFrameId) {
      renderConfetti();
    }
  }

  function renderConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.rotation += p.vr;
      if (p.y > canvas.height * 0.8) {
        p.opacity -= 0.022;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    particles = particles.filter((p) => p.y < canvas.height + 30 && p.opacity > 0);

    if (particles.length > 0) {
      animationFrameId = requestAnimationFrame(renderConfetti);
    } else {
      animationFrameId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setTimeout(() => launchConfetti(50), 350);
  }

  /* ==================== LIGHTBOX FOR ALL INTEGRATED PHOTOS ==================== */
  const photoTriggers = Array.from(document.querySelectorAll('.photo-trigger'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  let currentIndex = 0;

  function showPhoto(index) {
    currentIndex = (index + photoTriggers.length) % photoTriggers.length;
    const item = photoTriggers[currentIndex];
    const img = item.querySelector('img');
    const caption = item.querySelector('figcaption');

    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = caption ? caption.textContent.trim() : '';
  }

  function openLightbox(index) {
    showPhoto(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  photoTriggers.forEach((item, idx) => {
    item.addEventListener('click', () => openLightbox(idx));
  });

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', () => showPhoto(currentIndex - 1));
  nextBtn.addEventListener('click', () => showPhoto(currentIndex + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPhoto(currentIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(currentIndex + 1);
  });

  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 45) {
      showPhoto(diff > 0 ? currentIndex - 1 : currentIndex + 1);
    }
  }, { passive: true });
});
