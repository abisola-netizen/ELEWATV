/* ELEWA TV — shared site script */
(function () {
  'use strict';

  var EMAIL = 'Info@elewatv.com';

  /* Both website forms go to the "Kickstart Your Project With Elewa" Google Form.
     Film submissions are marked "FILM SUBMISSION" in the company field. */
  var GOOGLE_FORM = {
    actionUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdchxdAqb_l8esnT2IIjfsrAhl8ONuY8XTMBsOn9A0J4DwKtg/formResponse',
    entries: { name: 'entry.212281732', company: 'entry.1904072816', email: 'entry.1499351472', phone: 'entry.1301562687',
               services: 'entry.345344351', goals: 'entry.851275440', budget: 'entry.1858177341', timeline: 'entry.1929292914' }
  };

  /* Photos can't be dragged out or saved by right-click. Text stays selectable,
     so clients can copy contact details and print pages. */
  document.addEventListener('contextmenu', function (e) { if (e.target.tagName === 'IMG') e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { if (e.target.tagName === 'IMG') e.preventDefault(); });

  /* ================= NAV ================= */
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    Array.prototype.forEach.call(links.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* ================= TICKER (duplicated for a seamless loop) ================= */
  var track = document.querySelector('.ticker-track');
  if (track) track.innerHTML += track.innerHTML;

  /* ================= HOMEPAGE REEL (silent; stays still for reduced motion) ================= */
  var reel = document.getElementById('reel'), rt = document.getElementById('reelToggle');
  if (reel && rt) {
    var sync = function () {
      rt.textContent = reel.paused ? '▶' : '❚❚';
      rt.setAttribute('aria-label', reel.paused ? 'Play showreel' : 'Pause showreel');
    };
    var start = function () { reel.muted = true; var p = reel.play(); if (p && p.catch) p.catch(sync); };
    reel.addEventListener('play', sync); reel.addEventListener('pause', sync);
    rt.addEventListener('click', function () { if (reel.paused) start(); else reel.pause(); });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();
  }

  /* ================= VIDEOS ================= */
  var modal = document.getElementById('videoModal');
  var frame = modal ? modal.querySelector('.frame') : null;
  var lastFocus = null;
  function openVideo(id) {
    if (!modal || !frame) { window.open('https://www.youtube.com/watch?v=' + id, '_blank'); return; }
    frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
      '?rel=0&modestbranding=1&autoplay=1" title="ELEWA TV video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    lastFocus = document.activeElement;
    modal.classList.add('open');
    modal.querySelector('.video-close').focus();
  }
  function closeVideo() {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    if (frame) { frame.innerHTML = ''; frame.removeAttribute('style'); frame.parentNode.style.maxWidth = ''; }
    if (lastFocus) lastFocus.focus();
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-video]'), function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); openVideo(el.getAttribute('data-video')); });
  });
  /* Instagram videos open in the same player. Without it, or with ctrl/cmd-click, the link opens Instagram. */
  Array.prototype.forEach.call(document.querySelectorAll('[data-ig]'), function (el) {
    el.addEventListener('click', function (e) {
      if (!modal || !frame || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      var ratio = parseFloat(el.getAttribute('data-ratio')), extra = 205; /* Instagram's own header and footer */
      var w = Math.round(Math.max(280, Math.min(640, window.innerWidth - 40, (window.innerHeight - 130 - extra) / ratio)));
      frame.parentNode.style.maxWidth = w + 'px';
      frame.style.cssText = 'padding-top:0;background:#fff;height:' + Math.round(w * ratio + extra) + 'px';
      frame.innerHTML = '<iframe src="https://www.instagram.com/' + el.getAttribute('data-ig') +
        '/embed/" title="ELEWA TV video on Instagram" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>';
      lastFocus = el;
      modal.classList.add('open');
      modal.querySelector('.video-close').focus();
    });
  });
  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal) closeVideo(); });
    var vc = modal.querySelector('.video-close');
    if (vc) vc.addEventListener('click', closeVideo);
  }

  document.addEventListener('keydown', function (e) {
    if (!modal || !modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeVideo();
    /* Keep keyboard focus inside the player while it is open */
    if (e.key === 'Tab' && document.activeElement === modal.querySelector('.video-close') && e.shiftKey) {
      e.preventDefault(); frame.querySelector('iframe').focus();
    }
  });

  var printBtn = document.getElementById('printBtn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  /* ================= FORMS ================= */
  var openedAt = Date.now();
  /* Simple spam checks: a field people never see, and a minimum time on the page */
  function looksAutomated(form) { return form.elements.website.value !== '' || Date.now() - openedAt < 3000; }

  /* The fake entries so far used names like "fJiFxGwyOjAaLCJaDjqcHYTS": long, no
     spaces, capitals scattered through the word */
  function looksRandom(name) { return /^[A-Za-z]{14,}$/.test(name) && (name.match(/[a-z][A-Z]/g) || []).length >= 3; }

  /* Google does not let a website read its reply, so a network failure can be
     shown but a rejected entry cannot. The thank-you text gives an email fallback. */
  function send(form, answers, err) {
    if (looksAutomated(form)) {
      err.textContent = 'Please wait a moment and try again, or email us at ' + EMAIL + '.';
      return;
    }
    if (looksRandom(answers.name)) { err.textContent = 'Please check your name and add a space between first and last names, or email us at ' + EMAIL + '.'; return; }
    err.textContent = '';
    var data = new URLSearchParams();
    Object.keys(answers).forEach(function (k) {
      [].concat(answers[k]).forEach(function (v) { data.append(GOOGLE_FORM.entries[k] || k, v); });
    });
    var btn = form.querySelector('button[type="submit"]');
    var label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch(GOOGLE_FORM.actionUrl, { method: 'POST', mode: 'no-cors', body: data }).then(function () {
      var ok = document.getElementById(form.getAttribute('data-success'));
      if (window.gtag) window.gtag('event', 'generate_lead', { form_name: form.id });
      form.reset();
      ok.style.display = 'block';
      ok.scrollIntoView({ block: 'center' });
      ok.focus({ preventScroll: true });
    }, function () {
      err.textContent = 'Sorry, that didn\'t send. Your answers are still here. Please try again or email us at ' + EMAIL + '.';
    }).then(function () { btn.disabled = false; btn.textContent = label; });
  }
  function val(form, name) { return form.elements[name].value.trim(); }
  var OTHER = GOOGLE_FORM.entries.services + '.other_option_response';

  var enquiry = document.getElementById('enquiryForm');
  if (enquiry) enquiry.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = document.getElementById('enquiryError');
    var services = Array.prototype.filter.call(enquiry.querySelectorAll('input[name="services"]'), function (c) { return c.checked; }).map(function (c) { return c.value; });
    var other = val(enquiry, 'servicesOther');
    if (other && services.indexOf('__other_option__') === -1) services.push('__other_option__');
    if (!services.length) { err.textContent = 'Please choose at least one service.'; return; }
    if (services.indexOf('__other_option__') !== -1 && !other) { err.textContent = 'Please tell us which other service you need.'; enquiry.elements.servicesOther.focus(); return; }

    /* The Google Form has no package or sector question, so they go in front of the goals */
    var extra = [];
    if (val(enquiry, 'package')) extra.push('Package: ' + val(enquiry, 'package'));
    if (val(enquiry, 'sector')) extra.push('Sector: ' + val(enquiry, 'sector'));
    var answers = {
      name: val(enquiry, 'name'), company: val(enquiry, 'company'), email: val(enquiry, 'email'),
      phone: val(enquiry, 'phone') || 'Not given', services: services,
      goals: (extra.length ? extra.join(' | ') + '\n\n' : '') + val(enquiry, 'goals'),
      budget: val(enquiry, 'budget'), timeline: val(enquiry, 'timeline')
    };
    if (other) answers[OTHER] = other;
    send(enquiry, answers, err);
  });

  var fund = document.getElementById('fundForm');
  if (fund) fund.addEventListener('submit', function (e) {
    e.preventDefault();
    var answers = {
      name: val(fund, 'name'), company: 'FILM SUBMISSION: ' + val(fund, 'projectTitle'), email: val(fund, 'email'),
      phone: 'Not given', services: ['__other_option__'],
      goals: 'Format: ' + val(fund, 'format') + ' | Stage: ' + val(fund, 'stage') + '\n\nSynopsis:\n' + val(fund, 'synopsis'),
      budget: 'Other', timeline: 'Other'
    };
    answers[OTHER] = 'Film submission';
    send(fund, answers, document.getElementById('fundError'));
  });
})();

/* ================= MOTION =================
   Fades sections and cards up as they scroll into view. Skipped for
   visitors who ask their device for reduced motion. */
(function () {
  'use strict';
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var root = document.documentElement;
  root.classList.add('motion');

  /* Single blocks that rise on their own */
  var singles = '.section .tag, .section .h2, .section .lead, .head-row, .community-grid, .films-band, .fund-left, .fund-right, .contact-inner > *, .cta-inner > *, .faq-inner > *, .band .h2, .band .tag, .small-note';
  /* Groups whose children arrive one after another */
  var groups = '.tiles, .services, .partners, .packages, .video-grid';

  var items = [];
  Array.prototype.forEach.call(document.querySelectorAll(singles), function (el) {
    if (el.closest('.hero')) return;
    items.push(el);
  });
  Array.prototype.forEach.call(document.querySelectorAll(groups), function (g) {
    Array.prototype.forEach.call(g.children, function (child, i) {
      child.style.setProperty('--d', Math.min(i, 7) * 0.08 + 's');
      items.push(child);
    });
  });
  /* A heading's section block carries the "&" animation */
  Array.prototype.forEach.call(document.querySelectorAll('.h2'), function (h) { if (items.indexOf(h) === -1 && !h.closest('.hero')) items.push(h); });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  items.forEach(function (el) {
    el.classList.add('reveal');
    io.observe(el);
    /* Once a card has arrived, hand it back to its normal hover styles */
    if (el.parentElement && el.parentElement.matches(groups)) {
      el.addEventListener('transitionend', function done(ev) {
        if (ev.propertyName !== 'opacity' || !el.classList.contains('in')) return;
        el.removeEventListener('transitionend', done);
        el.classList.remove('reveal', 'in');
        el.style.removeProperty('--d');
      });
    }
  });

  /* Anything already on screen at load shows straight away */
  requestAnimationFrame(function () {
    items.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('in');
    });
  });

})();
