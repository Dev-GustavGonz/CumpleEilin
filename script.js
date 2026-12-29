document.addEventListener('DOMContentLoaded', () => {
  /* ==================== FOREST MORNING SCROLL-PARALLAX ENGINE ==================== */
  const skyMorning = document.getElementById('scene-sky-morning');
  const starsLayer = document.getElementById('scene-stars');
  const sunWrap = document.getElementById('scene-sun-wrap');
  const layerFar = document.getElementById('layer-far');
  const layerMidFar = document.getElementById('layer-mid-far');
  const layerMid = document.getElementById('layer-mid');
  const layerNear = document.getElementById('layer-near');
  const scrimEl = document.getElementById('scene-scrim');

  let ticking = false;

  function updateParallax() {
    ticking = false;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const raw = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

    // Curva suavizada para que la noche predomine arriba y el amanecer florezca al bajar
    const morningProgress = Math.pow(raw, 1.35);

    // 1. Cielo: noche -> amanecer menta/crema
    if (skyMorning) skyMorning.style.opacity = morningProgress.toFixed(3);
    if (starsLayer) starsLayer.style.opacity = Math.max(0, 1 - raw * 1.65).toFixed(3);

    // 2. Sol naciente: sube detrás de las montañas centrales y expande su halo
    if (sunWrap) {
      const sunY = 140 - morningProgress * 265; // sube desde +140px hasta -125px
      const sunScale = 0.72 + morningProgress * 0.48;
      sunWrap.style.transform = `translate(-50%, ${sunY.toFixed(1)}px) scale(${sunScale.toFixed(3)})`;
      sunWrap.style.opacity = Math.min(1, Math.max(0, (raw - 0.12) * 1.45)).toFixed(3);
    }

    // 3. Capas de montañas y bosques tropicales (paralaje vertical estilo Forest Morning):
    // Arriba (raw=0) las laderas frontales están elevadas cerrando el valle; al bajar descienden revelando el paisaje
    if (layerNear) {
      const yNear = -105 + raw * 155;
      layerNear.style.transform = `translateY(${yNear.toFixed(1)}px)`;
    }
    if (layerMid) {
      const yMid = -65 + raw * 105;
      layerMid.style.transform = `translateY(${yMid.toFixed(1)}px)`;
    }
    if (layerMidFar) {
      const yMidFar = -35 + raw * 65;
      layerMidFar.style.transform = `translateY(${yMidFar.toFixed(1)}px)`;
    }
    if (layerFar) {
      const yFar = -15 + raw * 35;
      layerFar.style.transform = `translateY(${yFar.toFixed(1)}px)`;
    }

    // 4. Velo nocturno: más oscuro arriba, más luminoso al amanecer
    if (scrimEl) {
      const scrimOpacity = Math.max(0.24, 0.85 - morningProgress * 0.58);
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
