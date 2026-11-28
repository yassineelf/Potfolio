document.addEventListener('DOMContentLoaded', function () {

  /* ---------------- NAV: mobile toggle ---------------- */
  var nav = document.getElementById('nav');
  var navToggle = document.getElementById('navToggle');
  var navLinksList = document.querySelector('.nav-links');
  var bodyEl = document.body;

  function closeMobileNav() {
    if (navLinksList) navLinksList.classList.remove('open');
    if (navToggle) navToggle.classList.remove('active');
    if (bodyEl) bodyEl.classList.remove('menu-open');
  }
  function toggleMobileNav() {
    if (!navLinksList || !navToggle) return;
    var isOpen = navLinksList.classList.toggle('open');
    navToggle.classList.toggle('active', isOpen);
    if (bodyEl) bodyEl.classList.toggle('menu-open', isOpen);
  }
  if (navToggle) navToggle.addEventListener('click', toggleMobileNav);

  var navLinkEls = document.querySelectorAll('.nav-link');
  navLinkEls.forEach(function (a) {
    a.addEventListener('click', closeMobileNav);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 900) closeMobileNav();
  });

  /* ---------------- NAV: scrolled state + scrollspy ---------------- */
  var sections = document.querySelectorAll('main section[id]');

  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);

    var scrollPos = window.scrollY + 140;
    var currentId = '';
    sections.forEach(function (sec) {
      if (scrollPos >= sec.offsetTop) currentId = sec.id;
    });
    navLinkEls.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + currentId);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- CURSOR GLOW ---------------- */
  var cursorGlow = document.querySelector('.cursor-glow');
  if (cursorGlow && window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('mousemove', function (e) {
      cursorGlow.style.left = e.clientX + 'px';
      cursorGlow.style.top = e.clientY + 'px';
      cursorGlow.classList.add('active');
    });
    document.addEventListener('mouseleave', function () {
      cursorGlow.classList.remove('active');
    });
  }

  /* ---------------- MAGNETIC BUTTONS ---------------- */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = 'translate(' + (x * 0.18) + 'px,' + (y * 0.35) + 'px)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = 'translate(0,0)';
      });
    });
  }

  /* ---------------- PARTICLES CANVAS ---------------- */
  var canvas = document.getElementById('particles');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var particles = [];
    var W, H;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    function initParticles() {
      var count = Math.min(70, Math.floor((W * H) / 22000));
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.6 + 0.4,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          o: Math.random() * 0.5 + 0.15
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(182,162,255,' + p.o + ')';
        ctx.fill();
      }
      if (!reduceMotion) requestAnimationFrame(draw);
    }
    resize();
    initParticles();
    draw();
    window.addEventListener('resize', function () {
      resize();
      initParticles();
    });
  }

  /* ---------------- REVEAL ON SCROLL ---------------- */
  var revealSelectors = ['.section-header', '.about-card', '.agent-card', '.contact-wrapper'];
  var revealEls = [];
  revealSelectors.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      if (!el.classList.contains('reveal-up') && !el.classList.contains('reveal-left') &&
          !el.classList.contains('reveal-right') && !el.classList.contains('reveal-scale')) {
        el.classList.add('reveal-up');
      }
      revealEls.push(el);
    });
  });
  // also pick up any elements already carrying reveal-* classes in markup
  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale').forEach(function (el) {
    if (revealEls.indexOf(el) === -1) revealEls.push(el);
  });

  var statsAnimated = false;
  function animateStats() {
    if (statsAnimated) return;
    var nums = document.querySelectorAll('.stat-num[data-count]');
    if (!nums.length) return;
    statsAnimated = true;
    nums.forEach(function (numEl) {
      var target = parseInt(numEl.getAttribute('data-count'), 10) || 0;
      var duration = 1200;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        numEl.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(step);
        else numEl.textContent = target;
      }
      requestAnimationFrame(step);
    });
  }

  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-in');
          entry.target.classList.remove('reveal-init');
          ro.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(function (el) {
      el.classList.add('reveal-init');
      ro.observe(el);
    });

    var heroStats = document.querySelector('.hero-stats');
    if (heroStats) {
      var statsObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateStats();
            statsObs.disconnect();
          }
        });
      }, { threshold: 0.4 });
      statsObs.observe(heroStats);
    }
  } else {
    revealEls.forEach(function (el) { el.classList.add('reveal-in'); });
    animateStats();
  }

  /* ---------------- SMOOTH SCROLL FOR NAV/FOOTER LINKS ---------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ---------------- SCROLL PROGRESS + CARD SPOTLIGHT ---------------- */
  var progressBar = document.getElementById('scrollProgress');
  window.addEventListener('scroll', function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && max > 0) progressBar.style.width = (window.scrollY / max * 100) + '%';
  }, { passive: true });
  document.querySelectorAll('.glass').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------------- AI CHAT WIDGET ---------------- */
  /*
    Connects to the "Ai lead qualification in a web site" n8n workflow,
    via its PRODUCTION webhook (this workflow must stay Active in n8n).
    Make sure n8n allows requests from your site's domain (CORS) —
    set N8N_CORS_ALLOW_ORIGIN to your domain, or "*" while testing.

    The Webhook node receives POST body: { "message": "<message>", "sessionId": "<id>" }
    (in n8n: {{ $json.body.message }} and {{ $json.body.sessionId }})
    and replies with whatever the "Respond to Webhook" node returns
    (this code reads output / text / message / reply / a plain string).
  */
  var WEBHOOK_URL = 'https://ysnnnn.app.n8n.cloud/webhook/0426df21-c8d8-4ca9-90f1-5d3ae3084c5d';

  /* One session id per visitor, so the n8n agent keeps the conversation memory.
     Sent to the webhook as body.sessionId. Stored in localStorage when available. */
  var sessionId = null;
  function getSessionId() {
    if (sessionId) return sessionId;
    try { sessionId = localStorage.getItem('chatSessionId'); } catch (err) { sessionId = null; }
    if (!sessionId) {
      sessionId = (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : 'sess-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
      try { localStorage.setItem('chatSessionId', sessionId); } catch (err) {}
    }
    return sessionId;
  }

  var chatBubble = document.getElementById('chatBubble');
  var chatPanel = document.getElementById('chatPanel');
  var chatClose = document.getElementById('chatClose');
  var chatForm = document.getElementById('chatForm');
  var chatInputEl = document.getElementById('chatInput');
  var chatBody = document.getElementById('chatBody');
  var chatTyping = document.getElementById('chatTyping');

  function openChat() {
    if (!chatPanel || !chatBubble) return;
    chatPanel.classList.add('open');
    chatBubble.classList.add('open');
    chatPanel.setAttribute('aria-hidden', 'false');
    chatBubble.setAttribute('aria-expanded', 'true');
    if (chatInputEl) setTimeout(function () { chatInputEl.focus(); }, 300);
  }
  function closeChat() {
    if (!chatPanel || !chatBubble) return;
    chatPanel.classList.remove('open');
    chatBubble.classList.remove('open');
    chatPanel.setAttribute('aria-hidden', 'true');
    chatBubble.setAttribute('aria-expanded', 'false');
  }
  if (chatBubble) {
    chatBubble.addEventListener('click', function () {
      chatPanel.classList.contains('open') ? closeChat() : openChat();
    });
  }
  if (chatClose) chatClose.addEventListener('click', closeChat);

  function appendMessage(text, sender) {
    if (!chatBody) return;
    var wrap = document.createElement('div');
    wrap.className = 'chat-msg chat-msg-' + sender;
    var bubble = document.createElement('div');
    bubble.className = 'chat-msg-bubble';
    bubble.textContent = text;
    wrap.appendChild(bubble);
    chatBody.appendChild(wrap);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function extractReply(data) {
    if (typeof data === 'string') return data;
    if (!data) return "Sorry, I didn't get a response.";
    if (Array.isArray(data)) data = data[0] || {};
    return data.output || data.text || data.message || data.reply || data.answer ||
      "Sorry, I didn't get a response.";
  }

  if (chatForm) {
    chatForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var message = (chatInputEl.value || '').trim();
      if (!message) return;

      appendMessage(message, 'user');
      chatInputEl.value = '';
      chatInputEl.focus();

      if (chatTyping) chatTyping.hidden = false;
      var sendBtn = chatForm.querySelector('.chat-send-btn');
      if (sendBtn) sendBtn.disabled = true;

      fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message, sessionId: getSessionId() })
      })
        .then(function (res) {
          if (!res.ok) throw new Error('Request failed: ' + res.status);
          return res.json().catch(function () { return res.text(); });
        })
        .then(function (data) {
          appendMessage(extractReply(data), 'bot');
        })
        .catch(function () {
          appendMessage("I couldn't reach the assistant right now — please try again in a moment.", 'error');
        })
        .finally(function () {
          if (chatTyping) chatTyping.hidden = true;
          if (sendBtn) sendBtn.disabled = false;
        });
    });
  }

});