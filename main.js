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

  // ── CUSTOM CURSOR ──
  const cursor = document.getElementById('cursor');
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let cursorX = mouseX;
  let cursorY = mouseY;
  
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    // Lerp smoothing (0.1 = soft and cinematic delayed tracking)
    cursorX += (mouseX - cursorX) * 0.1;
    cursorY += (mouseY - cursorY) * 0.1;
    
    if(cursor) {
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate3d(-50%, -50%, 0)`;
    }
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll('a, button, .project-card').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('hover-active'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('hover-active'));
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
