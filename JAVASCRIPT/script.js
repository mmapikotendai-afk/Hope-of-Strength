/* ============================================================
   HOPE & STRENGTH — Enhanced JavaScript
   Modern animations, interactions & UX improvements
   ============================================================ */

(function () {
  'use strict';

  // ===== PAGE LOAD TRANSITION =====
  window.addEventListener('load', () => {
    document.body.classList.add('loaded');
  });

  // ===== READING PROGRESS BAR =====
  const progressBar = document.createElement('div');
  progressBar.className = 'progress-bar';
  document.body.prepend(progressBar);

  window.addEventListener('scroll', () => {
    const scrolled = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    progressBar.style.width = Math.min(scrolled, 100) + '%';
  }, { passive: true });

  // ===== NAVBAR =====
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-menu a');
  let lastScroll = 0;
  let navVisible = true;

  // Mobile overlay
  const navOverlay = document.createElement('div');
  navOverlay.className = 'nav-overlay';
  document.body.appendChild(navOverlay);

  function toggleMenu(open) {
    hamburger.classList.toggle('active', open);
    navMenu.classList.toggle('active', open);
    navOverlay.classList.toggle('active', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const isActive = navMenu.classList.contains('active');
      toggleMenu(!isActive);
    });
  }

  navOverlay.addEventListener('click', () => toggleMenu(false));

  navLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // Keyboard close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
      toggleMenu(false);
    }
  });

  // Scroll effects
  window.addEventListener('scroll', () => {
    if (!navbar) return;
    const currentScroll = window.scrollY;

    // Sticky class
    navbar.classList.toggle('scrolled', currentScroll > 60);

    // Hide / show on scroll direction
    if (currentScroll > 300) {
      if (currentScroll > lastScroll && navVisible && !navMenu.classList.contains('active')) {
        navbar.style.transform = 'translateY(-100%)';
        navVisible = false;
      } else if (currentScroll < lastScroll && !navVisible) {
        navbar.style.transform = 'translateY(0)';
        navVisible = true;
      }
    } else {
      navbar.style.transform = 'translateY(0)';
      navVisible = true;
    }

    lastScroll = currentScroll;
  }, { passive: true });

  // Active link highlighting
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // ===== SMOOTH SCROLL =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href !== '#' && href.length > 1) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          window.scrollTo({ top: target.offsetTop - 90, behavior: 'smooth' });
        }
      }
    });
  });

  // ===== INTERSECTION OBSERVER - SCROLL REVEAL =====
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-in, .key-fact-card, .awareness-card, .stat-card').forEach(el => {
    el.classList.add('fade-in');
    revealObserver.observe(el);
  });

  // ===== ANIMATED COUNTER =====
  function animateCounter(el) {
    const target = parseFloat(el.getAttribute('data-target') || el.textContent);
    if (isNaN(target)) return;
    const isDecimal = target % 1 !== 0;
    const duration = 2200;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out quart
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = eased * target;

      el.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);

      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = isDecimal ? target.toFixed(1) : target;
    }

    requestAnimationFrame(update);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        if (!el.dataset.counted) {
          el.dataset.counted = 'true';
          animateCounter(el);
        }
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.6 });

  document.querySelectorAll('.stat-number[data-target]').forEach(el => counterObserver.observe(el));

  // ===== CARD 3D TILT =====
  const tiltCards = document.querySelectorAll('.awareness-card, .stat-card, .key-fact-card, .support-card');

  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s ease, box-shadow 0.5s ease';
      setTimeout(() => card.style.transition = '', 500);
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });

  // ===== BUTTON RIPPLE =====
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const ripple = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      ripple.className = 'ripple-effect';
      ripple.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${e.clientX - rect.left - size / 2}px;
        top: ${e.clientY - rect.top - size / 2}px;
      `;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });

  // ===== FAQ ACCORDION =====
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    if (!question) return;

    question.setAttribute('tabindex', '0');
    question.setAttribute('role', 'button');

    const toggle = () => {
      const isActive = item.classList.contains('active');
      // Close all
      faqItems.forEach(fi => {
        fi.classList.remove('active');
        const q = fi.querySelector('.faq-question');
        if (q) q.setAttribute('aria-expanded', 'false');
      });
      // Open this if was closed
      if (!isActive) {
        item.classList.add('active');
        question.setAttribute('aria-expanded', 'true');
        // Smooth scroll into view
        setTimeout(() => {
          const topPos = item.getBoundingClientRect().top + window.scrollY - 100;
          window.scrollTo({ top: topPos, behavior: 'smooth' });
        }, 100);
      }
    };

    question.addEventListener('click', toggle);
    question.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });

  // ===== SCROLL TO TOP =====
  const scrollTopBtn = document.createElement('button');
  scrollTopBtn.className = 'scroll-to-top';
  scrollTopBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>`;
  scrollTopBtn.setAttribute('aria-label', 'Scroll to top');
  document.body.appendChild(scrollTopBtn);

  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ===== NOTIFICATION SYSTEM =====
  function showNotification(message, type = 'info') {
    const existing = document.querySelectorAll('.notification');
    existing.forEach(n => n.remove());

    const notif = document.createElement('div');
    notif.className = `notification notification-${type}`;
    notif.textContent = message;
    notif.style.animation = 'notificationSlide 0.4s ease forwards';
    document.body.appendChild(notif);

    setTimeout(() => {
      notif.style.animation = 'slideOutRight 0.35s ease forwards';
      setTimeout(() => notif.remove(), 400);
    }, 3500);
  }

  // ===== CONTACT FORM =====
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalHtml = submitBtn.innerHTML;

      submitBtn.innerHTML = '<span style="opacity:0.7">Sending...</span>';
      submitBtn.disabled = true;

      setTimeout(() => {
        contactForm.reset();
        submitBtn.innerHTML = originalHtml;
        submitBtn.disabled = false;

        const formSuccess = document.getElementById('formSuccess');
        if (formSuccess) {
          formSuccess.style.display = 'block';
          formSuccess.style.animation = 'fadeInUp 0.5s ease';
          formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

          setTimeout(() => {
            formSuccess.style.opacity = '0';
            formSuccess.style.transition = 'opacity 0.4s ease';
            setTimeout(() => {
              formSuccess.style.display = 'none';
              formSuccess.style.opacity = '';
            }, 450);
          }, 5000);
        }

        showNotification('✓ Thank you! Your message has been sent.', 'success');
      }, 1600);
    });
  }

  // ===== DONATE BUTTONS =====
  const donateButtons = document.querySelectorAll('.donate-btn');
  donateButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      donateButtons.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // ===== PARALLAX HERO SHAPES =====
  const shapes = document.querySelectorAll('.shape');
  if (shapes.length) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const s = window.scrollY;
          shapes.forEach((shape, i) => {
            const rate = s * (0.15 + i * 0.07);
            shape.style.transform = `translateY(${rate}px)`;
          });
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // ===== PARALLAX PAGE HERO =====
  const pageHero = document.querySelector('.page-hero');
  if (pageHero) {
    const heroContent = pageHero.querySelector('.page-hero-content');
    window.addEventListener('scroll', () => {
      const s = window.scrollY;
      if (heroContent && s < pageHero.offsetHeight * 1.5) {
        heroContent.style.transform = `translateY(${s * 0.35}px)`;
        heroContent.style.opacity = 1 - s / (pageHero.offsetHeight * 1.2);
      }
    }, { passive: true });
  }

  // ===== TABLE ROW STAGGER =====
  const tableRows = document.querySelectorAll('.facilities-table tbody tr');
  const tableObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateX(0)';
        }, i * 40);
        tableObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  tableRows.forEach(row => {
    row.style.opacity = '0';
    row.style.transform = 'translateX(-15px)';
    row.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
    tableObserver.observe(row);
  });

  // ===== SECTION ENTER ANIMATIONS =====
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        sectionObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll(
    '.type-card, .risk-item, .prevention-card, .symptom-card, .story-card, .testimonial-card, .timeline-item, .survival-card, .message-card, .info-card, .overview-stat-card'
  ).forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.6s ease ${i % 4 * 0.1}s, transform 0.6s ease ${i % 4 * 0.1}s`;
    sectionObserver.observe(el);
  });

  // ===== HOVER SOUND (visual feedback) =====
  const cardLinks = document.querySelectorAll('.card-link');
  cardLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
      link.style.transition = 'gap 0.25s ease';
    });
  });

  // ===== LOGO CLICK =====
  const logo = document.querySelector('.logo');
  if (logo) {
    logo.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }

  // ===== KEYBOARD NAV =====
  document.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      document.body.classList.add('keyboard-nav');
    }
  });

  document.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-nav');
  });

  // ===== SCROLL INDICATOR =====
  const scrollIndicator = document.querySelector('.scroll-indicator');
  if (scrollIndicator) {
    scrollIndicator.addEventListener('click', () => {
      window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
    });

    window.addEventListener('scroll', () => {
      if (window.scrollY > 120) {
        scrollIndicator.style.opacity = '0';
        scrollIndicator.style.pointerEvents = 'none';
      } else {
        scrollIndicator.style.opacity = '1';
        scrollIndicator.style.pointerEvents = 'auto';
      }
    }, { passive: true });
  }

  // ===== CONSOLE BRANDING =====
  console.log('%c🎗 Hope & Strength', 'color: #C8556A; font-size: 22px; font-weight: bold; font-family: Georgia, serif;');
  console.log('%cBreast Cancer Awareness — Together We Can Make a Difference', 'color: #7A7080; font-size: 13px;');

})();
