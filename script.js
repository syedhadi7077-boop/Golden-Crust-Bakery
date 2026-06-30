/* =====================================================================
   MAISON DORÉE — script.js
   Handles: loading screen, hero curtain reveal, sticky nav + active link,
   mobile menu, scroll progress, scroll-to-top, scroll reveal animations,
   animated counters, product menu render + filter, gallery render,
   testimonials carousel, ripple button effect, contact form validation,
   newsletter form.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ===================================================================
     1. LOADING SCREEN
     Hide the loader once the page is ready, then trigger the hero
     curtain reveal + staggered headline animation.
     =================================================================== */
  const loader = document.getElementById('loader');
  const body = document.body;

  function hideLoader() {
    // Small delay so the loader animation is actually perceptible
    // even on fast connections (feels premium, not jarring).
    setTimeout(() => {
      loader.classList.add('hidden');
      // Open the hero curtains shortly after the loader fades.
      setTimeout(() => {
        body.classList.add('curtains-open');
      }, 250);
    }, 900);
  }

  if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader);
    // Fallback in case 'load' is delayed by slow external assets (e.g. fonts)
    setTimeout(hideLoader, 3000);
  }


  /* ===================================================================
     2. STICKY NAVBAR + ACTIVE LINK ON SCROLL
     =================================================================== */
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('main section[id]');
  const navLinkEls = document.querySelectorAll('.nav-link');
  const scrollProgress = document.getElementById('scrollProgress');
  const scrollTopBtn = document.getElementById('scrollTop');

  function onScroll() {
    const scrollY = window.scrollY;

    // Sticky navbar background swap
    navbar.classList.toggle('scrolled', scrollY > 60);

    // Scroll progress bar
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    scrollProgress.style.width = progress + '%';

    // Scroll-to-top button visibility
    scrollTopBtn.classList.toggle('visible', scrollY > 600);

    // Active nav link based on which section is in view
    let currentSectionId = sections[0]?.id;
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      // A section is "current" once its top has passed roughly a third of the viewport
      if (rect.top <= window.innerHeight * 0.35) {
        currentSectionId = section.id;
      }
    });

    navLinkEls.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${currentSectionId}`;
      link.classList.toggle('active', isActive);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load


  /* ===================================================================
     3. MOBILE MENU TOGGLE
     =================================================================== */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMobileMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    body.style.overflow = isOpen ? 'hidden' : '';
  });

  mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMobileMenu));


  /* ===================================================================
     4. SMOOTH SCROLLING FOR ALL ANCHOR / NAV LINKS
     (CSS `scroll-behavior: smooth` already covers most cases, but we
     handle it in JS too so we can close the mobile menu / offset
     for the fixed navbar height reliably across browsers.)
     =================================================================== */
  document.querySelectorAll('[data-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      closeMobileMenu();

      const navHeight = navbar.offsetHeight;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight + 1;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('scrollIndicator').addEventListener('click', () => {
    const about = document.getElementById('about');
    window.scrollTo({ top: about.offsetTop - navbar.offsetHeight, behavior: 'smooth' });
  });


  /* ===================================================================
     5. SCROLL REVEAL ANIMATIONS (Intersection Observer)
     Applies to any element with class "reveal" — direction is read
     from data-anim, and stagger delay from data-delay (ms).
     =================================================================== */
  const revealEls = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => el.classList.add('in-view'), delay);
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach((el) => revealObserver.observe(el));


  /* ===================================================================
     6. ANIMATED COUNTERS (About section stats)
     =================================================================== */
  const counters = document.querySelectorAll('.about-stat-number');

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1600;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      // Ease-out cubic for a smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach((el) => counterObserver.observe(el));


  /* ===================================================================
     7. PRODUCT DATA + MENU RENDERING
     Six categories of bakery products with real Unsplash imagery.
     =================================================================== */
  const products = [
    {
      category: 'cakes',
      tag: 'Cakes',
      name: 'Opéra Royale',
      price: '$58',
      desc: 'Layers of almond sponge, coffee buttercream & dark chocolate ganache.',
      rating: 5,
      img: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=80'
    },
    {
      category: 'pastries',
      tag: 'Pastries',
      name: 'Butter Croissant',
      price: '$6',
      desc: 'Hand-laminated 36 times for a delicate, golden, flaky crumb.',
      rating: 5,
      img: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80'
    },
    {
      category: 'sweets',
      tag: 'Donuts',
      name: 'Golden Glaze Donut',
      price: '$5',
      desc: 'Brioche dough fried to order, finished with a warm honey glaze.',
      rating: 4,
      img: 'https://images.unsplash.com/photo-1551106652-a5bcf4b29ab6?auto=format&fit=crop&w=900&q=80'
    },
    {
      category: 'sweets',
      tag: 'Cookies',
      name: 'Sablé Caramel',
      price: '$4',
      desc: 'Crumbly French butter cookie filled with salted caramel.',
      rating: 5,
      img: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=900&q=80'
    },
    {
      category: 'bread',
      tag: 'Bread',
      name: 'Levain Tradition',
      price: '$9',
      desc: '48-hour fermented sourdough with a deep, crackling crust.',
      rating: 5,
      img: 'https://images.unsplash.com/photo-1549931319-a545177418c4?auto=format&fit=crop&w=900&q=80'
    },
    {
      category: 'cakes',
      tag: 'Cupcakes',
      name: 'Vanilla Bean Cupcake',
      price: '$5',
      desc: 'Madagascar vanilla sponge crowned with silky Swiss meringue.',
      rating: 4,
      img: 'https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?auto=format&fit=crop&w=900&q=80'
    },
    {
      category: 'cakes',
      tag: 'Cakes',
      name: 'Noir et Framboise',
      price: '$62',
      desc: 'Dark chocolate mousse cake layered with fresh raspberry confit.',
      rating: 5,
      img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80'
    },
    {
      category: 'pastries',
      tag: 'Pastries',
      name: 'Pain au Chocolat',
      price: '$6',
      desc: 'Two batons of Valrhona dark chocolate wrapped in laminated dough.',
      rating: 5,
      img: 'https://images.unsplash.com/photo-1623334044303-241021148842?auto=format&fit=crop&w=900&q=80'
    },
    {
      category: 'bread',
      tag: 'Bread',
      name: 'Rustic Baguette',
      price: '$4',
      desc: 'Crisp golden crust, airy crumb — baked fresh every two hours.',
      rating: 4,
      img: 'https://images.unsplash.com/photo-1568471173242-461f0a730452?auto=format&fit=crop&w=900&q=80'
    },
  ];

  const menuGrid = document.getElementById('menuGrid');

  function starString(count) {
    return '★'.repeat(count) + '☆'.repeat(5 - count);
  }

  function renderProducts(list) {
    menuGrid.innerHTML = list.map((p, i) => `
      <article class="product-card" data-category="${p.category}" style="animation-delay:${i * 70}ms">
        <div class="product-img-wrap">
          <img src="${p.img}" alt="${p.name}" loading="lazy" />
          <span class="product-tag">${p.tag}</span>
        </div>
        <div class="product-body">
          <div class="product-top-row">
            <h3 class="product-name">${p.name}</h3>
            <span class="product-price">${p.price}</span>
          </div>
          <p class="product-desc">${p.desc}</p>
          <div class="product-footer">
            <span class="product-rating" aria-label="${p.rating} out of 5 stars">${starString(p.rating)}</span>
            <button class="add-cart-btn ripple" aria-label="Add ${p.name} to cart">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <circle cx="9" cy="20" r="1.4" fill="currentColor" stroke="none"/>
                <circle cx="18" cy="20" r="1.4" fill="currentColor" stroke="none"/>
                <path d="M2 3h2l2.6 12.6a2 2 0 002 1.6h8.6a2 2 0 002-1.6L21 8H6"/>
              </svg>
            </button>
          </div>
        </div>
      </article>
    `).join('');

    attachRippleListeners(menuGrid.querySelectorAll('.ripple'));
  }

  renderProducts(products);

  // Filter buttons
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      const filtered = filter === 'all' ? products : products.filter((p) => p.category === filter);
      renderProducts(filtered);
    });
  });


  /* ===================================================================
     8. GALLERY RENDERING (with hover zoom handled in CSS)
     =================================================================== */
  const galleryImages = [
    { url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=80', caption: 'Morning Bake', size: 'tall' },
    { url: 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=900&q=80', caption: 'Patisserie Counter', size: 'wide' },
    { url: 'https://images.unsplash.com/photo-1517433367423-c7e5b0f35086?auto=format&fit=crop&w=900&q=80', caption: 'Hand-Laminated', size: '' },
    { url: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=900&q=80', caption: 'Fresh From The Oven', size: '' },
    { url: 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=900&q=80', caption: 'Cake Atelier', size: '' },
    { url: 'https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=900&q=80', caption: 'Macaron Tower', size: 'tall' },
    { url: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=900&q=80', caption: 'The Display Window', size: '' },
    { url: 'https://images.unsplash.com/photo-1605522561233-768ad7a8fabf?auto=format&fit=crop&w=900&q=80', caption: 'Golden Crust', size: 'wide' },
  ];

  const galleryGrid = document.getElementById('galleryGrid');
  galleryGrid.innerHTML = galleryImages.map((g, i) => `
    <figure class="gallery-item ${g.size}" style="animation-delay:${i * 90}ms">
      <img src="${g.url}" alt="${g.caption}" loading="lazy" />
      <div class="gallery-overlay"><span>${g.caption}</span></div>
    </figure>
  `).join('');


  /* ===================================================================
     9. TESTIMONIALS CAROUSEL
     =================================================================== */
  const testimonials = [
    {
      text: 'Every visit to Maison Dorée feels like a small celebration. The croissants are, without exaggeration, the best I\u2019ve had outside Paris.',
      name: 'Isabella Moreau',
      role: 'Food Critic, Le Gourmet',
      stars: 5,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80'
    },
    {
      text: 'The wedding cake exceeded every expectation. Delicate, beautifully balanced, and genuinely the most talked-about part of our reception.',
      name: 'James & Charlotte Reed',
      role: 'Wedding Clients',
      stars: 5,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80'
    },
    {
      text: 'I order their sourdough every single week. You can genuinely taste the difference that real fermentation time makes.',
      name: 'Daniel Whitfield',
      role: 'Regular Patron',
      stars: 5,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80'
    },
    {
      text: 'Elegant packaging, faultless service, and pastries that taste as good as the boutique looks. Worth every cent.',
      name: 'Amara Okafor',
      role: 'Corporate Events Planner',
      stars: 4,
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80'
    },
  ];

  const track = document.getElementById('testimonialTrack');
  const dotsWrap = document.getElementById('testimonialDots');

  track.innerHTML = testimonials.map((t) => `
    <div class="testimonial-card">
      <div class="testimonial-card-inner">
        <div class="testimonial-quote-icon">&ldquo;</div>
        <p class="testimonial-text">${t.text}</p>
        <div class="testimonial-stars">${starString(t.stars)}</div>
        <div class="testimonial-person">
          <span class="testimonial-avatar"><img src="${t.avatar}" alt="${t.name}" loading="lazy" /></span>
          <span>
            <span class="testimonial-name" style="display:block;">${t.name}</span>
            <span class="testimonial-role">${t.role}</span>
          </span>
        </div>
      </div>
    </div>
  `).join('');

  dotsWrap.innerHTML = testimonials.map((_, i) =>
    `<button class="testimonial-dot ${i === 0 ? 'active' : ''}" aria-label="Go to testimonial ${i + 1}"></button>`
  ).join('');

  let currentTestimonial = 0;
  const dotEls = dotsWrap.querySelectorAll('.testimonial-dot');

  function goToTestimonial(index) {
    currentTestimonial = (index + testimonials.length) % testimonials.length;
    track.style.transform = `translateX(-${currentTestimonial * 100}%)`;
    dotEls.forEach((d, i) => d.classList.toggle('active', i === currentTestimonial));
  }

  dotEls.forEach((dot, i) => dot.addEventListener('click', () => goToTestimonial(i)));

  // Auto-advance every 6 seconds, pausing politely on hover
  let testimonialInterval = setInterval(() => goToTestimonial(currentTestimonial + 1), 6000);
  const testimonialWrap = document.querySelector('.testimonial-track-wrap');
  testimonialWrap.addEventListener('mouseenter', () => clearInterval(testimonialInterval));
  testimonialWrap.addEventListener('mouseleave', () => {
    testimonialInterval = setInterval(() => goToTestimonial(currentTestimonial + 1), 6000);
  });

  // Basic swipe support for touch devices
  let touchStartX = 0;
  testimonialWrap.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  testimonialWrap.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (diff > 50) goToTestimonial(currentTestimonial - 1);
    else if (diff < -50) goToTestimonial(currentTestimonial + 1);
  }, { passive: true });


  /* ===================================================================
     10. BUTTON RIPPLE EFFECT
     =================================================================== */
  function attachRippleListeners(elements) {
    elements.forEach((btn) => {
      btn.addEventListener('click', function (e) {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const circle = document.createElement('span');
        circle.className = 'ripple-circle';
        circle.style.width = circle.style.height = `${size}px`;
        circle.style.left = `${e.clientX - rect.left - size / 2}px`;
        circle.style.top = `${e.clientY - rect.top - size / 2}px`;
        btn.appendChild(circle);
        setTimeout(() => circle.remove(), 650);
      });
    });
  }
  attachRippleListeners(document.querySelectorAll('.ripple'));


  /* ===================================================================
     11. CONTACT FORM VALIDATION
     =================================================================== */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  const validators = {
    name: (val) => val.trim().length >= 2 || 'Please enter your full name.',
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) || 'Please enter a valid email address.',
    phone: (val) => val.trim() === '' || /^[+\d][\d\s().-]{6,}$/.test(val.trim()) || 'Please enter a valid phone number.',
    message: (val) => val.trim().length >= 10 || 'Your message should be at least 10 characters.',
  };

  function validateField(input) {
    const fieldName = input.name;
    const validator = validators[fieldName];
    if (!validator) return true;

    const result = validator(input.value);
    const group = input.closest('.form-group');
    const errorEl = document.getElementById(`${fieldName}Error`);

    if (result === true) {
      group.classList.remove('error');
      errorEl.textContent = '';
      return true;
    } else {
      group.classList.add('error');
      errorEl.textContent = result;
      return false;
    }
  }

  // Validate on blur for immediate, gentle feedback
  ['name', 'email', 'phone', 'message'].forEach((fieldName) => {
    const input = document.getElementById(fieldName);
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      // Clear the error as soon as the user starts correcting it
      if (input.closest('.form-group').classList.contains('error')) validateField(input);
    });
  });

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const fields = ['name', 'email', 'phone', 'message'].map((id) => document.getElementById(id));
    const allValid = fields.map(validateField).every(Boolean);

    if (!allValid) {
      fields.find((f) => f.closest('.form-group').classList.contains('error'))?.focus();
      return;
    }

    const submitBtn = contactForm.querySelector('.btn-full');
    submitBtn.classList.add('loading');
    formSuccess.classList.remove('show');

    // Simulate network request (no backend in this static build)
    setTimeout(() => {
      submitBtn.classList.remove('loading');
      formSuccess.classList.add('show');
      contactForm.reset();
      fields.forEach((f) => f.closest('.form-group').classList.remove('error'));

      // Hide the success message after a while
      setTimeout(() => formSuccess.classList.remove('show'), 5000);
    }, 1400);
  });


  /* ===================================================================
     12. NEWSLETTER FORM (footer)
     =================================================================== */
  const newsletterForm = document.getElementById('newsletterForm');
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = newsletterForm.querySelector('input');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
      input.style.borderColor = '#c0503f';
      return;
    }
    input.style.borderColor = 'var(--champagne)';
    input.value = '';
    const btn = newsletterForm.querySelector('button');
    const original = btn.innerHTML;
    btn.innerHTML = '✓';
    setTimeout(() => { btn.innerHTML = original; }, 2000);
  });


  /* ===================================================================
     13. FOOTER YEAR
     =================================================================== */
  document.getElementById('year').textContent = new Date().getFullYear();

});
