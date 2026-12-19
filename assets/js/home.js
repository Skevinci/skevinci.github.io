// Home page behaviour (used by _layouts/home.html).
(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme toggle (initial theme is set inline in <head> to avoid a flash).
  var toggle = document.querySelector('.theme-toggle');
  if (toggle) toggle.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // External links open in a new tab.
  document.querySelectorAll('a[href]').forEach(function (a) {
    var u; try { u = new URL(a.href, location.href); } catch (e) { return; }
    if (/^https?:$/.test(u.protocol) && u.hostname !== location.hostname) {
      a.target = '_blank'; a.rel = 'noopener noreferrer';
    }
  });

  // Top bar: transparent over the landing reel, solid (with the name) after it.
  var bar = document.querySelector('.topbar');
  var landing = document.querySelector('.landing');
  var onScroll = function () {
    var edge = landing ? landing.offsetHeight - 64 : 120;
    var over = window.scrollY < edge;
    bar.classList.toggle('on-dark', over);
    bar.classList.toggle('is-scrolled', !over);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  var hasIO = 'IntersectionObserver' in window;

  // Highlight the nav link of the section in view.
  var links = {};
  document.querySelectorAll('.nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if (hasIO) {
    var current = null;
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (current) current.classList.remove('is-active');
        current = links[e.target.id] || null;
        if (current) current.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach(function (s) { navIO.observe(s); });
  }


  // Landing reel: play the clips in turn with a cross-fade; pause while off screen.
  (function () {
    if (!landing) return;
    var vids = Array.prototype.slice.call(landing.querySelectorAll('.reel video'));
    if (!vids.length) return;
    var title = landing.querySelector('.reel-cap__title');
    var src = landing.querySelector('.reel-cap__src a');
    var text = landing.querySelector('.reel-cap__text');
    var dots = landing.querySelectorAll('.reel-dots i');
    var toggle = landing.querySelector('.reel-toggle');
    var cur = 0, paused = reduceMotion, visible = true, fails = 0;

    var load = function (v) { if (!v.getAttribute('src')) { v.src = v.dataset.src; v.load(); } };
    var play = function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    var show = function (i) {
      var prev = vids[cur], next = vids[i];
      cur = i;
      load(next);
      try { next.currentTime = 0; } catch (e) {}
      if (!paused && visible) play(next);
      next.classList.add('is-on');
      if (prev !== next) setTimeout(function () { prev.classList.remove('is-on'); prev.pause(); }, 1100);
      text.style.opacity = 0;
      setTimeout(function () {
        title.textContent = next.dataset.title;
        src.textContent = next.dataset.srcLabel;
        src.href = next.dataset.url;
        text.style.opacity = 1;
      }, 350);
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
      load(vids[(i + 1) % vids.length]);   // warm the next clip
    };
    vids.forEach(function (v, i) {
      v.addEventListener('ended', function () { if (i === cur) show((cur + 1) % vids.length); });
      v.addEventListener('playing', function () { fails = 0; });
      v.addEventListener('error', function () {   // skip a clip that cannot play; stop if none can
        if (i === cur && !paused && ++fails < vids.length) show((cur + 1) % vids.length);
      });
    });
    var setPaused = function (p) {
      paused = p;
      landing.classList.toggle('is-paused', p);
      toggle.setAttribute('aria-label', p ? 'Play background video' : 'Pause background video');
      if (p) vids[cur].pause(); else if (visible) play(vids[cur]);
    };
    toggle.addEventListener('click', function () { setPaused(!paused); });
    setPaused(paused);
    if (!reduceMotion) load(vids[1 % vids.length]);
    if (hasIO) new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (!visible) vids[cur].pause(); else if (!paused) play(vids[cur]);
    }).observe(landing);
  })();

  // Teaser videos: load and play only while on screen; posters only for reduced motion.
  var videos = document.querySelectorAll('video[data-src]');
  if (!reduceMotion && hasIO) {
    var vidIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) { v.src = v.dataset.src; }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) { v.pause(); }
      });
    }, { rootMargin: '200px 0px' });
    videos.forEach(function (v) { vidIO.observe(v); });
  }

  // "Related" links in research cards: flash the target paper.
  document.querySelectorAll('.area__related a').forEach(function (a) {
    a.addEventListener('click', function () {
      var t = document.querySelector(a.getAttribute('href'));
      if (!t) return;
      t.classList.remove('is-flash'); void t.offsetWidth; t.classList.add('is-flash');
      setTimeout(function () { t.classList.remove('is-flash'); }, 1800);
    });
  });

})();
