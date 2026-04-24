/**
 * Healthy Smile Dental Clinic – Main JavaScript
 * Optimized & Robust Version
 */

'use strict';

/* ── DOM References ── */
const navbar      = document.getElementById('navbar');
const hamburger   = document.getElementById('hamburger');
const navLinks    = document.getElementById('nav-links');
const navLinkEls  = document.querySelectorAll('.nav-link');
const backToTop   = document.getElementById('back-to-top');
const currentYear = document.getElementById('current-year');
const apptForm    = document.getElementById('appointment-form');
const formSuccess = document.getElementById('form-success');
const submitBtn   = document.getElementById('submit-btn');

/* ── Current Year ── */
if (currentYear) currentYear.textContent = new Date().getFullYear();

/* ── Minimum Date for Booking (Today) ── */
const apptDateInputGlobal = document.getElementById('appt-date');
if (apptDateInputGlobal) {
  const today = new Date().toISOString().split('T')[0];
  apptDateInputGlobal.setAttribute('min', today);
}

/* ── Clinic Real-time Status (Open/Closed) ── */
function updateClinicStatus() {
  const statusEl = document.getElementById('clinic-status');
  if (!statusEl) return;

  const now = new Date();
  const day = now.getDay(); 
  const hour = now.getHours();
  
  const isOpenDay = (day !== 5); 
  const isOpenTime = (hour >= 9 && hour < 19);

  if (isOpenDay && isOpenTime) {
    statusEl.textContent = '● Actuellement Ouvert';
    statusEl.className = 'status-badge open';
  } else {
    statusEl.textContent = '○ Actuellement Fermé';
    statusEl.className = 'status-badge closed';
  }
}

// Ensure the DOM is fully loaded before running status logic
document.addEventListener('DOMContentLoaded', () => {
  updateClinicStatus();
  setInterval(updateClinicStatus, 60000); // 1 minute interval
});

/* ── Navbar Scroll behavior ── */
function handleScroll() {
  const scrollY = window.scrollY;
  if (navbar) navbar.classList.toggle('scrolled', scrollY > 20);
  if (backToTop) backToTop.classList.toggle('visible', scrollY > 400);

  /* Active nav link */
  const sections = document.querySelectorAll('section[id]');
  let currentSection = '';
  const navHeight = navbar ? 76 : 0;

  sections.forEach(section => {
    const top    = section.offsetTop - navHeight - 100;
    const bottom = top + section.offsetHeight;
    if (scrollY >= top && scrollY < bottom) {
      currentSection = section.getAttribute('id');
    }
  });

  navLinkEls.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentSection}`) {
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

/* ── Mobile Menu ── */
function toggleMenu(open) {
  if (!hamburger || !navLinks) return;
  const isOpen = open !== undefined ? open : !hamburger.classList.contains('open');
  hamburger.classList.toggle('open', isOpen);
  navLinks.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

if (hamburger) hamburger.addEventListener('click', () => toggleMenu());
navLinkEls.forEach(link => link.addEventListener('click', () => toggleMenu(false)));

/* ── Scroll Animations (AOS-lite) ── */
const aosObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.aosDelay || 0;
      setTimeout(() => {
        entry.target.classList.add('aos-animate');
      }, parseInt(delay));
      aosObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('[data-aos]').forEach(el => aosObserver.observe(el));

/* ── Animated Counters ── */
function animateCounter(el, target) {
  let current = 0;
  const duration = 5000; // 5 seconds
  const frameRate = 1000 / 60; // 60fps for smoothness
  const totalFrames = duration / frameRate;
  const increment = target / totalFrames;
  
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      el.textContent = target >= 1000 ? (target / 1000).toFixed(0) + 'k' : Math.round(target);
      clearInterval(timer);
    } else {
      el.textContent = Math.round(current);
    }
  }, frameRate);
}
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target, parseInt(entry.target.dataset.count));
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.stat-number[data-count]').forEach(el => counterObserver.observe(el));

/* ── Testimonials Slider ── */
(function initSlider() {
  const track = document.getElementById('testimonials-track');
  if (!track) return;
  const cards = Array.from(track.querySelectorAll('.testimonial-card'));
  const getVisible = () => window.innerWidth <= 640 ? 1 : (window.innerWidth <= 992 ? 2 : 4);
  let current = 0;
  
  function goTo(index) {
    const visible = getVisible();
    const maxIndex = cards.length - visible;
    current = Math.max(0, Math.min(index, maxIndex));
    const cardW = cards[0].offsetWidth;
    track.style.transform = `translateX(-${current * (cardW + 24)}px)`;
  }
  
  document.getElementById('next-btn')?.addEventListener('click', () => goTo(current + 1));
  document.getElementById('prev-btn')?.addEventListener('click', () => goTo(current - 1));
  
  window.addEventListener('resize', () => goTo(current));
  goTo(0);
})();

/* ── Form Logic ── */
if (apptForm) {
  const newApptBtn = document.getElementById('new-appt-btn');
  const nameInput  = document.getElementById('appt-name');
  const phoneInput = document.getElementById('appt-phone');
  const dateInput  = document.getElementById('appt-date');
  const servInput  = document.getElementById('appt-service');

  apptForm.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;
    const requiredFields = [nameInput, phoneInput, dateInput, servInput];

    requiredFields.forEach(field => {
      if (!field.value.trim()) {
        field.style.borderColor = '#ef4444';
        isValid = false;
      } else {
        field.style.borderColor = '';
      }
    });

    if (!isValid) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Envoi...</span>';
    }
    
    setTimeout(() => {
      apptForm.style.display = 'none';
      const formTitle = document.querySelector('.form-card h3');
      if (formTitle) formTitle.style.display = 'none';
      if (formSuccess) formSuccess.classList.add('visible');
    }, 1000);
  });

  // Clear red border on input
  [nameInput, phoneInput, dateInput, servInput].forEach(field => {
    field.addEventListener('input', () => {
      field.style.borderColor = '';
    });
  });

  if (newApptBtn) {
    newApptBtn.addEventListener('click', () => {
      apptForm.reset();
      apptForm.style.display = 'block';
      const formTitle = document.querySelector('.form-card h3');
      if (formTitle) formTitle.style.display = 'block';
      if (formSuccess) formSuccess.classList.remove('visible');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> <span>Confirmer le Rendez-vous</span>';
      }
    });
  }
}

/* ── Gallery ── */
const galleryGrid = document.getElementById('gallery-grid');
if (galleryGrid) {
  document.getElementById('gallery-prev')?.addEventListener('click', () => galleryGrid.scrollBy({ left: -320, behavior: 'smooth' }));
  document.getElementById('gallery-next')?.addEventListener('click', () => galleryGrid.scrollBy({ left: 320, behavior: 'smooth' }));
}

/* ── Service Modal ── */
const serviceModal = document.getElementById('service-modal');
const serviceDetails = {
  'service-cleaning': { title: 'Détartrage & Hygiène', icon: '<i class="fa-solid fa-teeth"></i>', color: '#0ea5e9', bg: 'rgba(14,165,233,0.1)', desc: 'Nettoyage en profondeur pour éliminer le tartre et prévenir les maladies des gencives.' },
  'service-whitening': { title: 'Blanchiment Dentaire', icon: '<i class="fa-solid fa-wand-magic-sparkles"></i>', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', desc: 'Éclaircissez vos dents en toute sécurité avec nos techniques professionnelles.' },
  'service-implants': { title: 'Implants Dentaires', icon: '<i class="fa-solid fa-tooth"></i>', color: '#22c55e', bg: 'rgba(34,197,94,0.1)', desc: 'Remplacement durable des dents manquantes avec des implants de haute qualité.' },
  'service-ortho': { title: 'Orthodontie Moderne', icon: '<i class="fa-solid fa-align-center"></i>', color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', desc: 'Alignement dentaire via bagues ou gouttières invisibles.' },
  'service-cosmetic': { title: 'Dentisterie Esthétique', icon: '<i class="fa-solid fa-star"></i>', color: '#ec4899', bg: 'rgba(236,72,153,0.1)', desc: 'Sublimez votre sourire avec des facettes ou du remodelage personnalisé.' },
  'service-emergency': { title: 'Soins d\'Urgence', icon: '<i class="fa-solid fa-circle-exclamation"></i>', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', desc: 'Prise en charge rapide pour douleurs aiguës et urgences dentaires.' }
};

function openModal(id) {
  const data = serviceDetails[id];
  if (!data || !serviceModal) return;
  const iconEl = document.getElementById('modal-icon');
  const titleEl = document.getElementById('modal-title');
  const descEl = document.getElementById('modal-description');
  if (iconEl) { iconEl.innerHTML = data.icon; iconEl.style.color = data.color; iconEl.style.background = data.bg; }
  if (titleEl) titleEl.textContent = data.title;
  if (descEl) descEl.textContent = data.desc;
  serviceModal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

document.querySelectorAll('.service-link').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent global smooth scroll from triggering
    openModal(link.closest('.service-card').id);
  });
});

document.getElementById('modal-close')?.addEventListener('click', () => { serviceModal.classList.remove('active'); document.body.style.overflow = ''; });
document.getElementById('modal-overlay')?.addEventListener('click', () => { serviceModal.classList.remove('active'); document.body.style.overflow = ''; });
document.getElementById('modal-book-btn')?.addEventListener('click', () => { serviceModal.classList.remove('active'); document.body.style.overflow = ''; });

/* ── Smooth Scroll ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      
      // Calculate position
      const navHeight = navbar ? navbar.offsetHeight : 76;
      const targetPosition = target.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = targetPosition - navHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      
      // Close mobile menu if open
      if (navLinks && navLinks.classList.contains('open')) {
        toggleMenu(false);
      }
    }
  });
});

if (backToTop) {
  backToTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

console.log('Healthy Smile JS Loaded');
