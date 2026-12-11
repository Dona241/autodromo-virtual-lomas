/* ============================================================
   AUTÓDROMO VIRTUAL LOMAS — script.js
   - Scroll suave animado (custom easing) para anclas internas
   - Reveal on scroll (IntersectionObserver)
   - Banner de reserva al cargar
   - Header con efecto al scrollear
   - Botón flotante de WhatsApp
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Menú móvil ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Año en el footer ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Scroll suave animado para anclas (#...) ---------- */
  // Easing easeInOutCubic: arranque y frenado suaves
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function smoothScrollTo(targetY, duration) {
    var startY = window.pageYOffset || document.documentElement.scrollTop;
    var distance = targetY - startY;
    if (Math.abs(distance) < 1) return;
    var startTime = null;
    var step = function (timestamp) {
      if (startTime === null) startTime = timestamp;
      var elapsed = timestamp - startTime;
      var progress = Math.min(elapsed / duration, 1);
      var eased = easeInOutCubic(progress);
      window.scrollTo(0, startY + distance * eased);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }

  // Interceptamos todos los links a #secciones
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      var headerHeight = 86;
      var rect = target.getBoundingClientRect();
      var targetY = window.pageYOffset + rect.top - headerHeight - 12;
      if (targetY < 0) targetY = 0;
      // 1100ms con easeInOutCubic: arranque y frenado suaves, sin salto brusco
      smoothScrollTo(targetY, 1100);
      // Cerrar menú móvil si estaba abierto
      if (nav && nav.classList.contains('open')) {
        nav.classList.remove('open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  /* ---------- Reveal on scroll ---------- */
  // Marcamos como "reveal" los bloques que queremos animar al entrar
  var revealTargets = [
    '.section-kicker',
    '.intro-layout > div',
    '.intro-copy',
    '.feature-content',
    '.price-card',
    '.price-note',
    '.prices .button',
    '.steps-heading',
    '.step',
    '.quote',
    '.visit-copy',
    '.map-frame',
    '.final-cta-content'
  ];

  revealTargets.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      el.classList.add('reveal');
    });
  });

  // Stagger en el step-grid y price-grid
  document.querySelectorAll('.step').forEach(function (el, i) {
    el.setAttribute('data-delay', String(i + 1));
  });
  document.querySelectorAll('.price-card').forEach(function (el, i) {
    el.setAttribute('data-delay', String(i + 1));
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach(function (el) {
      // No observamos los que ya están en el hero (ese se anima con CSS al load)
      if (el.closest('.hero')) return;
      io.observe(el);
    });
  } else {
    // Fallback: todo visible
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* ---------- Banner de reserva (aparece apenas entrás) ---------- */
  var banner = document.getElementById('reserveBanner');
  var closeBtn = document.getElementById('reserveClose');
  if (banner) {
    // Lo mostramos casi de inmediato, con un micro-delay para que se sienta como entrada
    setTimeout(function () { banner.classList.add('show'); }, 400);
  }
  if (closeBtn && banner) {
    closeBtn.addEventListener('click', function () {
      banner.classList.remove('show');
    });
  }

  /* ---------- Header con efecto al scrollear ---------- */
  var header = document.querySelector('.header');
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle('scrolled', y > 30);
    // Botón flotante de WhatsApp: aparece al scrollear un poco
    var waFloat = document.querySelector('.wa-float');
    if (waFloat) waFloat.classList.toggle('show', y > 280);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

})();
