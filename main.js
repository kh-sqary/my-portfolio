  // ── PRELOADER ──
  window.addEventListener('load', () => {
    setTimeout(() => {
      const prog = document.querySelector('.preloader-progress');
      if (prog) prog.style.width = '100%';
      setTimeout(() => document.body.classList.add('loaded'), 400);
    }, 500);
  });

  // ── HAMBURGER MENU ──
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-links a');

  function toggleMenu() {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    if (mobileMenu.classList.contains('active')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  if (hamburger) {
    hamburger.addEventListener('click', toggleMenu);
    mobileLinks.forEach(link => {
      link.addEventListener('click', toggleMenu);
    });
  }

  // ── MAGNETIC ELEMENTS ──
  const magnets = document.querySelectorAll('.magnetic');
  magnets.forEach(magnet => {
    magnet.addEventListener('mousemove', function(e) {
      const position = magnet.getBoundingClientRect();
      const x = e.clientX - position.left - position.width / 2;
      const y = e.clientY - position.top - position.height / 2;
      
      magnet.style.transform = `translate(${x * 0.15}px, ${y * 0.25}px)`;
      magnet.style.transition = 'none';
    });
    magnet.addEventListener('mouseleave', function(e) {
      magnet.style.transition = 'transform 0.3s cubic-bezier(0.7, 0, 0.3, 1)';
      magnet.style.transform = `translate(0px, 0px)`;
    });
  });

  // ── CUSTOM CURSOR & SPOTLIGHT ──
  const cursor = document.getElementById('cursor');
  const ring = document.getElementById('cursor-ring');
  const heroGlow = document.querySelector('.hero-bg-glow');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;
  let gx = mx, gy = my;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if(cursor) {
      cursor.style.transform = `translate3d(${mx}px, ${my}px, 0) translate3d(-50%, -50%, 0)`;
    }
  });

  function animateRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    if(ring) {
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate3d(-50%, -50%, 0)`;
    }
    if(heroGlow) {
      gx += (mx - gx) * 0.04; // Smooth lag for spotlight
      gy += ((my + window.scrollY) - gy) * 0.04;
      heroGlow.style.transform = `translate3d(${gx}px, ${gy}px, 0) translate3d(-50%, -50%, 0)`;
    }
    requestAnimationFrame(animateRing);
  }
  animateRing();

  document.querySelectorAll('a, button, .project-card, .skill-pill, .service-item, .hamburger').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('hover-active'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('hover-active'));
  });

  // ── MOUSE GLOW ON CARDS ──
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    });
  });

  // ── FORM VALIDATION & SUBMISSION ──
  const formSubmit = document.querySelector('.form-submit');
  const formCard = document.querySelector('#contactForm');
  const formInputs = document.querySelectorAll('.form-group input, .form-group textarea');
  
  if(formCard && formSubmit) {
    // Add success overlay HTML to the card dynamically
    const overlayHtml = `
      <div class="form-success-overlay">
        <div class="form-success-icon">✓</div>
        <div class="form-success-title">Message Sent</div>
        <div class="form-success-text">Thanks for reaching out! I'll get back to you shortly.</div>
      </div>
    `;
    formCard.insertAdjacentHTML('beforeend', overlayHtml);
    const successOverlay = document.querySelector('.form-success-overlay');

    formCard.addEventListener('submit', async (e) => {
      e.preventDefault(); // Stop standard form submission
      
      formSubmit.classList.add('loading');
      const formData = new FormData(formCard);
      
      try {
        const response = await fetch(formCard.action, {
          method: formCard.method,
          body: formData,
          headers: { 'Accept': 'application/json' }
        });
        
        if (response.ok) {
          formSubmit.classList.remove('loading');
          successOverlay.classList.add('active');
          formCard.reset();
          // Hide overlay after 4 seconds
          setTimeout(() => successOverlay.classList.remove('active'), 4000);
        } else {
          formSubmit.classList.remove('loading');
          alert('Oops! There was a problem submitting your form. Please check your data.');
        }
      } catch (error) {
        formSubmit.classList.remove('loading');
        alert('Network error! Please try again later.');
      }
    });

    // Custom shake animation on built-in HTML5 validation fail
    formInputs.forEach(input => {
      input.addEventListener('invalid', () => {
        input.classList.remove('error');
        void input.offsetWidth; // trigger reflow to reset animation
        input.classList.add('error');
        setTimeout(() => input.classList.remove('error'), 400); 
      });
    });
  }

  // ── SCROLL REVEAL ──
  const reveals = document.querySelectorAll('.reveal');
  reveals.forEach(el => el.classList.add('hidden'));
  const observer = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.remove('hidden');
          entry.target.classList.add('visible');
        }, i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  reveals.forEach(el => observer.observe(el));