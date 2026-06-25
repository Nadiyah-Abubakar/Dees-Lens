/* ===========================
   DEE'S LENS — JAVASCRIPT
   =========================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ==============================
     1. NAVBAR — scroll & mobile
     ============================== */
  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    backTop.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close mobile menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (navLinks.classList.contains('open') &&
        !navLinks.contains(e.target) &&
        !navToggle.contains(e.target)) {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });


  /* ==============================
     2. HERO SLIDESHOW
     ============================== */
  const heroImgs = document.querySelectorAll('.hero-img');
  const heroDots = document.querySelectorAll('.hero-dot');
  let currentSlide = 0;
  let slideInterval;

  function goToSlide(index) {
    heroImgs[currentSlide].classList.remove('hero-img--active');
    heroImgs[currentSlide].style.animation = 'none';
    heroDots[currentSlide].classList.remove('hero-dot--active');
    heroDots[currentSlide].setAttribute('aria-selected', 'false');

    currentSlide = index;

    const img = heroImgs[currentSlide];
    img.classList.add('hero-img--active');
    // Restart zoom animation
    img.style.animation = 'none';
    void img.offsetWidth; // reflow
    img.style.animation = 'heroZoom 8s ease forwards';

    heroDots[currentSlide].classList.add('hero-dot--active');
    heroDots[currentSlide].setAttribute('aria-selected', 'true');
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % heroImgs.length);
  }

  function startSlideshow() {
    clearInterval(slideInterval);
    slideInterval = setInterval(nextSlide, 5000);
  }

  heroDots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goToSlide(i);
      startSlideshow();
    });
  });

  startSlideshow();


  /* ==============================
     3. STATS COUNTER ANIMATION
     ============================== */
  const statNums = document.querySelectorAll('.stat-num');
  let statsAnimated = false;

  function animateStats() {
    if (statsAnimated) return;
    statsAnimated = true;
    statNums.forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800;
      const step = 16;
      const increment = target / (duration / step);
      let current = 0;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          el.textContent = target;
          clearInterval(timer);
        } else {
          el.textContent = Math.floor(current);
        }
      }, step);
    });
  }

  const statsStrip = document.querySelector('.stats-strip');
  if (statsStrip) {
    const statsObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) animateStats();
    }, { threshold: 0.4 });
    statsObserver.observe(statsStrip);
  }


  /* ==============================
     4. PORTFOLIO FILTER + LIGHTBOX
     ============================== */
  const filterBtns    = document.querySelectorAll('.filter-btn');
  const portItems     = document.querySelectorAll('.port-item');
  const lightbox      = document.getElementById('lightbox');
  const lightboxImg   = document.getElementById('lightboxImg');
  const lightboxCap   = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev  = document.getElementById('lightboxPrev');
  const lightboxNext  = document.getElementById('lightboxNext');
  const lightboxBg    = document.getElementById('lightboxBackdrop');

  let visibleItems = [];  // currently visible items
  let lightboxIndex = 0;

  // Filter logic
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('filter-btn--active'));
      btn.classList.add('filter-btn--active');

      const filter = btn.dataset.filter;
      portItems.forEach(item => {
        const match = filter === 'all' || item.dataset.category === filter;
        if (match) {
          item.classList.remove('hidden');
          item.style.opacity = '0';
          item.style.transform = 'scale(0.95)';
          requestAnimationFrame(() => {
            setTimeout(() => {
              item.style.opacity = '1';
              item.style.transform = 'scale(1)';
              item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            }, 50);
          });
        } else {
          item.classList.add('hidden');
        }
      });
      buildVisibleItems();
    });
  });

  function buildVisibleItems() {
    visibleItems = [...portItems].filter(item => !item.classList.contains('hidden'));
  }
  buildVisibleItems();

  // Open lightbox
  function openLightbox(index) {
    lightboxIndex = index;
    const item = visibleItems[index];
    const img  = item.querySelector('img');
    const cat  = item.querySelector('.port-cat')?.textContent || '';
    const title = item.querySelector('h3')?.textContent || '';

    lightboxImg.src = img.src.replace('w=700', 'w=1200').replace('w=900', 'w=1400');
    lightboxImg.alt = img.alt;
    lightboxCap.textContent = cat ? `${cat} — ${title}` : title;

    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function showLightboxItem(index) {
    const len = visibleItems.length;
    lightboxIndex = (index + len) % len;
    openLightbox(lightboxIndex);
  }

  // Attach zoom buttons
  portItems.forEach((item, i) => {
    const zoomBtn = item.querySelector('.port-zoom');
    if (zoomBtn) {
      zoomBtn.addEventListener('click', e => {
        e.stopPropagation();
        buildVisibleItems();
        const visIdx = visibleItems.indexOf(item);
        if (visIdx !== -1) openLightbox(visIdx);
      });
    }
    // Also click on whole card
    item.addEventListener('click', () => {
      buildVisibleItems();
      const visIdx = visibleItems.indexOf(item);
      if (visIdx !== -1) openLightbox(visIdx);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxBg.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => showLightboxItem(lightboxIndex - 1));
  lightboxNext.addEventListener('click', () => showLightboxItem(lightboxIndex + 1));

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')   showLightboxItem(lightboxIndex - 1);
    if (e.key === 'ArrowRight')  showLightboxItem(lightboxIndex + 1);
  });

  // Swipe support
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) {
      dx < 0 ? showLightboxItem(lightboxIndex + 1) : showLightboxItem(lightboxIndex - 1);
    }
  }, { passive: true });


  /* ==============================
     5. TESTIMONIALS SCROLL
     ============================== */
  const testiTrack = document.getElementById('testiTrack');
  const testiCards = document.querySelectorAll('.testi-card');
  const testiPrev  = document.getElementById('testiPrev');
  const testiNext  = document.getElementById('testiNext');
  let testiIndex = 0;
  const VISIBLE = () => window.innerWidth > 900 ? 4 : window.innerWidth > 600 ? 2 : 1;

  function updateTesti() {
    const visible = VISIBLE();
    const max = Math.max(0, testiCards.length - visible);
    testiIndex = Math.min(testiIndex, max);

    // Calculate offset per card
    const card = testiCards[0];
    const gap  = 24; // 1.5rem
    const cardW = card.offsetWidth + gap;
    testiTrack.style.transform = `translateX(-${testiIndex * cardW}px)`;
  }

  testiPrev.addEventListener('click', () => { testiIndex = Math.max(0, testiIndex - 1); updateTesti(); });
  testiNext.addEventListener('click', () => { testiIndex = Math.min(testiCards.length - VISIBLE(), testiIndex + 1); updateTesti(); });

  // Make track scrollable
  testiTrack.style.overflow = 'hidden';
  testiTrack.style.transition = 'transform 0.45s cubic-bezier(0.4,0,0.2,1)';

  // Wrap cards
  const testiWrapper = document.createElement('div');
  testiWrapper.style.cssText = 'overflow:hidden; width:100%;';
  testiTrack.parentNode.insertBefore(testiWrapper, testiTrack);
  testiWrapper.appendChild(testiTrack);

  window.addEventListener('resize', () => {
    updateTesti();
  }, { passive: true });


  /* ==============================
     6. BOOKING FORM
     ============================== */
  const bookingForm     = document.getElementById('bookingForm');
  const otherTypeGroup  = document.getElementById('otherTypeGroup');
  const typeOtherInput  = document.getElementById('typeOther');

  // Show/hide "Other" text field
  document.querySelectorAll('input[name="photoType"]').forEach(radio => {
    radio.addEventListener('change', () => {
      otherTypeGroup.style.display = radio.value === 'Other' && radio.checked ? 'flex' : 'none';
    });
  });

  // Form validation helpers
  function showError(fieldId, errorId, msg) {
    const field = document.getElementById(fieldId);
    const err   = document.getElementById(errorId);
    if (field)  field.classList.add('invalid');
    if (err)    err.textContent = msg;
  }

  function clearError(fieldId, errorId) {
    const field = document.getElementById(fieldId);
    const err   = document.getElementById(errorId);
    if (field)  field.classList.remove('invalid');
    if (err)    err.textContent = '';
  }

  function validateForm() {
    let valid = true;
    clearError('clientName',   'errorName');
    clearError('clientEmail',  'errorEmail');
    clearError('clientPhone',  'errorPhone');
    clearError('sessionDate',  'errorDate');
    clearError('sessionBudget','errorBudget');
    document.getElementById('errorType').textContent = '';
    document.getElementById('errorOther').textContent = '';

    const name   = document.getElementById('clientName').value.trim();
    const email  = document.getElementById('clientEmail').value.trim();
    const phone  = document.getElementById('clientPhone').value.trim();
    const date   = document.getElementById('sessionDate').value;
    const budget = document.getElementById('sessionBudget').value;
    const photoType = document.querySelector('input[name="photoType"]:checked');
    const sendVia   = document.querySelector('input[name="sendVia"]:checked')?.value;

    if (!name) { showError('clientName', 'errorName', 'Please enter your name.'); valid = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError('clientEmail', 'errorEmail', 'Please enter a valid email address.'); valid = false;
    }
    if (!phone) { showError('clientPhone', 'errorPhone', 'Please enter your phone number.'); valid = false; }
    if (!date) { showError('sessionDate', 'errorDate', 'Please select a preferred date.'); valid = false; }
    if (!photoType) { document.getElementById('errorType').textContent = 'Please select a photography type.'; valid = false; }
    if (photoType?.value === 'Other') {
      const otherTxt = document.getElementById('otherTypeText').value.trim();
      if (!otherTxt) { document.getElementById('errorOther').textContent = 'Please describe your needs.'; valid = false; }
    }
    if (!budget) { showError('sessionBudget', 'errorBudget', 'Please select a budget range.'); valid = false; }

    return { valid, name, email, phone, date, budget, photoType, sendVia };
  }

  bookingForm.addEventListener('submit', e => {
    e.preventDefault();
    const { valid, name, email, phone, date, budget, photoType, sendVia } = validateForm();
    if (!valid) return;

    const typeValue   = photoType.value === 'Other'
      ? `Other: ${document.getElementById('otherTypeText').value.trim()}`
      : photoType.value;
    const location  = document.getElementById('sessionLocation').value.trim() || 'Not specified';
    const message   = document.getElementById('sessionMessage').value.trim() || 'None';

    const msgBody = `
Booking Inquiry — Dee's Lens

Name:          ${name}
Email:         ${email}
Phone/WhatsApp:${phone}
Preferred Date:${date}
Session Type:  ${typeValue}
Location:      ${location}
Budget:        ${budget}
Message:
${message}
    `.trim();

    if (sendVia === 'whatsapp') {
      const waMsg = encodeURIComponent(msgBody);
      window.open(`https://wa.me/2348000000000?text=${waMsg}`, '_blank');
    } else {
      // Email
      const subject = encodeURIComponent(`Booking Inquiry — ${typeValue} | ${name}`);
      const body    = encodeURIComponent(msgBody);
      window.location.href = `mailto:deeslens@gmail.com?subject=${subject}&body=${body}`;
    }

    showToast('✓ Your inquiry has been sent! Dee will be in touch soon.', 'success');
    bookingForm.reset();
    otherTypeGroup.style.display = 'none';
  });


  /* ==============================
     7. TOAST NOTIFICATION
     ============================== */
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(msg, type = '') {
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.className = `toast ${type} visible`;
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 4500);
  }


  /* ==============================
     8. BACK TO TOP
     ============================== */
  const backTop = document.getElementById('backTop');
  backTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* ==============================
     9. SCROLL REVEAL
     ============================== */
  const revealEls = document.querySelectorAll([
    '.about-images', '.about-content',
    '.service-card', '.port-item',
    '.testi-card', '.booking-info',
    '.booking-form-wrap', '.stat-item',
    '.section-header', '.contact-method'
  ].join(', '));

  revealEls.forEach((el, i) => {
    el.classList.add('reveal');
    // Stagger cards
    if (el.closest('.services-grid') || el.closest('.testi-track')) {
      const siblings = el.parentElement.children;
      const idx = [...siblings].indexOf(el);
      if (idx < 3) el.classList.add(`reveal-delay-${idx + 1}`);
    }
  });

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));


  /* ==============================
     10. FOOTER YEAR
     ============================== */
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();


  /* ==============================
     11. ACTIVE NAV LINK on scroll
     ============================== */
  const sections = document.querySelectorAll('section[id], .stats-strip');
  const navLinkEls = document.querySelectorAll('.nav-link:not(.nav-cta)');

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinkEls.forEach(link => link.classList.remove('active'));
        const target = entry.target.id;
        const active = document.querySelector(`.nav-link[href="#${target}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));


  /* ==============================
     12. CURSOR SPARKLE (subtle)
     ============================== */
  const sparkleContainer = document.createElement('div');
  sparkleContainer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9998;overflow:hidden;';
  document.body.appendChild(sparkleContainer);

  let sparkleCount = 0;
  document.addEventListener('mousemove', e => {
    if (sparkleCount > 3) return;
    if (Math.random() > 0.05) return;
    sparkleCount++;
    const sp = document.createElement('div');
    const size = Math.random() * 5 + 2;
    sp.style.cssText = `
      position: absolute;
      width: ${size}px; height: ${size}px;
      border-radius: 50%;
      background: rgba(201,169,110,0.6);
      left: ${e.clientX}px; top: ${e.clientY}px;
      transform: translate(-50%,-50%);
      pointer-events: none;
      animation: sparkleOut 0.8s ease forwards;
    `;
    sparkleContainer.appendChild(sp);
    setTimeout(() => { sp.remove(); sparkleCount--; }, 800);
  }, { passive: true });

  // Add sparkle CSS
  const sparkleStyle = document.createElement('style');
  sparkleStyle.textContent = `
    @keyframes sparkleOut {
      0%   { opacity: 0.8; transform: translate(-50%,-50%) scale(1); }
      100% { opacity: 0; transform: translate(-50%, calc(-50% - 20px)) scale(0); }
    }
  `;
  document.head.appendChild(sparkleStyle);


  /* ==============================
     13. ACTIVE NAV STYLE
     ============================== */
  const activeNavStyle = document.createElement('style');
  activeNavStyle.textContent = `
    .nav-link.active { color: var(--charcoal) !important; }
    .navbar:not(.scrolled) .nav-link.active { color: var(--white) !important; }
    .nav-link.active::after { transform: scaleX(1) !important; }
  `;
  document.head.appendChild(activeNavStyle);

});
