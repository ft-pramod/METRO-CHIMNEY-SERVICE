/* =========================================================
   Metro Chimney Service — Interactive Scripts (Vanilla JS)
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initHeroSlider();
  initBrandsModal();
  initServicesSearchAndToggle();
  initCallbackForm();
  initHighlightCarousel();
  initServiceAreas();
  initStatsCounter();
  initExpertProgress();
  initContactForm();
  initSubpageLeadForms();
  initFaqAccordion();
  initFooter();
  initFloatingAndPopup();
  initBookingModal();
  initScrollReveal();
});

const LEAD_CONFIG = {
  email: 'anshhworkspace@gmail.com',
  endpoint: 'https://formsubmit.co/ajax/anshhworkspace@gmail.com',
  whatsappNumber: '917291014997'
};

function getRootPrefix() {
  const path = window.location.pathname.replace(/\\/g, '/');
  return /\/(brands|cities)\//.test(path) ? '../' : '';
}

function normalizePhone(raw) {
  return String(raw || '').replace(/\D/g, '');
}

function buildFallbackLinks(fields, formLabel) {
  const lines = [`Metro Chimney Service — ${formLabel}`, ''];
  Object.entries(fields).forEach(([k, v]) => {
    if (v && !k.startsWith('_')) {
      const label = k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' ');
      lines.push(`${label}: ${v}`);
    }
  });
  const body = lines.join('\n');
  const subject = `New Chimney Inquiry (${formLabel}) - Metro Chimney Service`;
  const mailtoUrl = `mailto:${LEAD_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const waUrl = `https://wa.me/${LEAD_CONFIG.whatsappNumber}?text=${encodeURIComponent(body)}`;
  return { mailtoUrl, waUrl };
}

function setFormFeedback(el, type, message, fallback) {
  if (!el) return;
  el.classList.remove('is-sending', 'is-success', 'is-error');
  if (type) el.classList.add(`is-${type}`);
  el.textContent = message;

  if (fallback) {
    const wrap = document.createElement('div');
    wrap.className = 'fallback-links';

    const mailLink = document.createElement('a');
    mailLink.href = fallback.mailtoUrl;
    mailLink.innerHTML = '<i class="fas fa-envelope"></i> Email Directly';

    const waLink = document.createElement('a');
    waLink.href = fallback.waUrl;
    waLink.target = '_blank';
    waLink.rel = 'noopener';
    waLink.className = 'wa-fallback';
    waLink.innerHTML = '<i class="fab fa-whatsapp"></i> Send on WhatsApp';

    wrap.appendChild(mailLink);
    wrap.appendChild(waLink);
    el.appendChild(document.createElement('br'));
    el.appendChild(wrap);
  }
}

async function submitLeadForm(form, statusEl, formLabel) {
  const formData = new FormData(form);
  if (formData.get('_honey')) {
    return;
  }

  const fields = {};
  formData.forEach((value, key) => {
    fields[key] = String(value).trim();
  });

  const phoneVal = fields.mobile || fields.phone || '';
  const phoneDigits = normalizePhone(phoneVal);
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    setFormFeedback(statusEl, 'error', 'Please enter a valid 10-digit mobile number.');
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnText = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  }
  setFormFeedback(statusEl, 'sending', 'Sending your request to Metro Chimney Service...');

  const payload = {
    ...fields,
    form_type: formLabel,
    source_page: document.title,
    page_url: window.location.href,
    _subject: `New ${formLabel} from ${fields.name || 'Customer'} - Metro Chimney Service`,
    _template: 'table',
    _captcha: 'false'
  };

  const fallback = buildFallbackLinks(fields, formLabel);

  if (window.location.protocol === 'file:') {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
    setFormFeedback(
      statusEl,
      'error',
      'Direct email submission requires hosting over http/https. Use one-click Email or WhatsApp below:',
      fallback
    );
    return;
  }

  try {
    const res = await fetch(LEAD_CONFIG.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok && (data.success === 'true' || data.success === true)) {
      setFormFeedback(
        statusEl,
        'success',
        `Thank you, ${fields.name || 'Customer'}! Your request has been emailed to Metro Chimney Service. We will call you shortly on ${phoneVal}.`
      );
      form.reset();
    } else {
      throw new Error(data.message || 'Submission failed');
    }
  } catch (err) {
    setFormFeedback(
      statusEl,
      'error',
      'Could not send automatically right now. Please send instantly via Email or WhatsApp:',
      fallback
    );
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  }
}

/* ---------- 1. Mobile Navigation & City Dropdown ---------- */
function initMobileMenu() {
  const trigger = document.getElementById('mobileMenuTrigger');
  const navMenu = document.getElementById('navMenu');
  const overlay = document.getElementById('menuOverlay');
  const closeBtn = document.getElementById('mobileMenuClose');
  const cityItem = document.getElementById('cityMenuItem');
  const cityLink = document.getElementById('cityMenuTrigger');

  function closeMenu() {
    navMenu?.classList.remove('active');
    overlay?.classList.remove('active');
  }

  trigger?.addEventListener('click', () => {
    navMenu?.classList.add('active');
    overlay?.classList.add('active');
  });

  closeBtn?.addEventListener('click', closeMenu);
  overlay?.addEventListener('click', closeMenu);

  cityLink?.addEventListener('click', (e) => {
    e.preventDefault();
    cityItem?.classList.toggle('open');
  });

  navMenu?.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
}

/* ---------- 2. Hero Slider ---------- */
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slider .slide');
  const indicators = document.querySelectorAll('.hero-slider .indicator');
  const prevBtn = document.getElementById('heroPrev');
  const nextBtn = document.getElementById('heroNext');
  const sliderEl = document.querySelector('.hero-slider');
  if (!slides.length) return;

  let current = 0;
  let timer;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
    indicators.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function startAuto() {
    timer = setInterval(() => showSlide(current + 1), 5500);
  }

  function resetAuto() {
    clearInterval(timer);
    startAuto();
  }

  prevBtn?.addEventListener('click', () => { showSlide(current - 1); resetAuto(); });
  nextBtn?.addEventListener('click', () => { showSlide(current + 1); resetAuto(); });
  indicators.forEach((dot, idx) => {
    dot.addEventListener('click', () => { showSlide(idx); resetAuto(); });
  });

  sliderEl?.addEventListener('mouseenter', () => clearInterval(timer));
  sliderEl?.addEventListener('mouseleave', startAuto);

  startAuto();
}

/* ---------- 3. Chimney Brands Modal Popup ---------- */
function initBrandsModal() {
  const brandPages = {
    FABER: 'brands/faber-chimney-service.html',
    ELICA: 'brands/elica-chimney-service.html',
    KAFF: 'brands/kaff-chimney-service.html',
    GLEN: 'brands/glen-chimney-service.html',
    HINDWARE: 'brands/hindware-chimney-service.html',
    KUTCHINA: 'brands/kutchina-chimney-service.html'
  };

  const brands = [
    'FABER', 'ELICA', 'KAFF', 'GLEN', 'HINDWARE', 'KUTCHINA',
    'GILMA', 'PRESTIGE', 'CATA', 'INDESIT', 'SUNFLAME', 'SMEG',
    'SIEMENS', 'GAGGENAU', 'CROMPTON', 'RUWA', 'INALSA', 'OTHER'
  ];

  const overlay = document.getElementById('brandsOverlay');
  const grid = document.getElementById('brandsGrid');
  const searchInput = document.getElementById('brandsSearchInput');
  const closeBtn = document.getElementById('brandsCloseBtn');
  if (!overlay || !grid) return;

  const prefix = getRootPrefix();

  grid.innerHTML = brands
    .map((name) => {
      const initials = name.slice(0, 2).toUpperCase();
      const pageHref = brandPages[name]
        ? `${prefix}${brandPages[name]}`
        : (prefix ? `${prefix}index.html#contact-section` : '#contact-section');
      const hasPage = Boolean(brandPages[name]);
      return `
        <a class="brand-card" href="${pageHref}" data-brand="${name.toLowerCase()}" data-has-page="${hasPage}">
          <div class="brand-badge">${initials}</div>
          <span class="brand-name">${name}</span>
        </a>
      `;
    })
    .join('');

  function openModal() {
    overlay.classList.add('open');
    syncModalBodyOverflow();
    setTimeout(() => searchInput?.focus(), 60);
  }

  function closeModal() {
    overlay.classList.remove('open');
    syncModalBodyOverflow();
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open="brands-popup"]');
    if (trigger) {
      e.preventDefault();
      openModal();
    }
    if (e.target === overlay) closeModal();
  });

  closeBtn?.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.brand-card');
    if (card) {
      const chosen = card.querySelector('.brand-name')?.textContent || '';
      const msgBox = document.querySelector('#contactForm textarea[name="message"]');
      if (msgBox && chosen) {
        msgBox.value = `Need chimney service for ${chosen} brand.`;
      }
      closeModal();
    }
  });

  searchInput?.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase().trim();
    grid.querySelectorAll('.brand-card').forEach((card) => {
      const b = card.getAttribute('data-brand') || '';
      card.classList.toggle('hidden', !b.includes(q));
    });
  });
}

/* ---------- 4. Services Live Search & View More Toggle ---------- */
function initServicesSearchAndToggle() {
  const searchInput = document.getElementById('serviceSearch');
  const suggestionsBox = document.getElementById('suggestions');
  const suggestionItems = document.querySelectorAll('.suggestion-item');
  const cards = document.querySelectorAll('#servicesGrid .service-card');
  const moreBtn = document.getElementById('moreServicesBtn');
  const noResults = document.getElementById('noServicesMsg');

  let expanded = false;

  function applyFilter(query) {
    const q = query.toLowerCase().trim();
    let visibleCount = 0;

    cards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      const isExtra = card.classList.contains('hidden-service');

      if (q) {
        const match = text.includes(q);
        card.style.display = match ? 'flex' : 'none';
        if (match) visibleCount++;
      } else {
        card.style.display = '';
        if (!isExtra || expanded) visibleCount++;
      }
    });

    if (noResults) {
      noResults.style.display = visibleCount === 0 ? 'block' : 'none';
    }
    if (moreBtn) {
      moreBtn.style.display = q ? 'none' : 'flex';
    }
  }

  searchInput?.addEventListener('focus', () => {
    suggestionsBox?.classList.add('open');
  });

  searchInput?.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase().trim();
    suggestionItems.forEach((item) => {
      item.style.display = item.textContent.toLowerCase().includes(q) ? 'block' : 'none';
    });
    suggestionsBox?.classList.add('open');
    applyFilter(searchInput.value);
  });

  suggestionItems.forEach((item) => {
    item.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = item.textContent;
        applyFilter(item.textContent);
      }
      suggestionsBox?.classList.remove('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
      suggestionsBox?.classList.remove('open');
    }
  });

  moreBtn?.addEventListener('click', () => {
    expanded = !expanded;
    document.querySelectorAll('.hidden-service').forEach((card) => {
      card.classList.toggle('show', expanded);
    });
    moreBtn.innerHTML = expanded
      ? 'HIDE SERVICES <i class="fas fa-minus"></i>'
      : 'VIEW MORE SERVICES <i class="fas fa-plus"></i>';
  });
}

/* ---------- 5. Callback Request Form ---------- */
function initCallbackForm() {
  const form = document.getElementById('chimneyForm');
  const feedback = document.getElementById('callbackFeedback');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submitLeadForm(form, feedback, 'Callback Request');
  });
}

/* ---------- 6. 4-Slide Feature Highlights Carousel ---------- */
function initHighlightCarousel() {
  const wrapper = document.getElementById('highlightWrapper');
  const slides = document.querySelectorAll('.highlight-slide');
  const dots = document.querySelectorAll('.highlight-dot');
  const container = document.querySelector('.highlight-slider-container');
  if (!wrapper || !slides.length) return;

  let idx = 0;
  let interval;

  function goTo(n) {
    idx = (n + slides.length) % slides.length;
    wrapper.style.transform = `translateX(-${idx * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  function start() {
    interval = setInterval(() => goTo(idx + 1), 5000);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goTo(i);
      clearInterval(interval);
      start();
    });
  });

  container?.addEventListener('mouseenter', () => clearInterval(interval));
  container?.addEventListener('mouseleave', start);

  let touchStartX = 0;
  container?.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  });
  container?.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (diff < -50) goTo(idx + 1);
    if (diff > 50) goTo(idx - 1);
  });

  start();
}

/* ---------- 7. Service Areas Directory ---------- */
function initServiceAreas() {
  const cityDirectory = [
    {
      city: 'New Delhi',
      href: 'cities/new-delhi-chimney-repair.html',
      localities: [
        'Connaught Place, New Delhi', 'Chanakyapuri, New Delhi', 'Defence Colony, New Delhi',
        'South Extension, New Delhi', 'Vasant Vihar, New Delhi', 'Jor Bagh, New Delhi',
        'Lodhi Colony, New Delhi', 'Golf Links, New Delhi', 'RK Puram, New Delhi',
        'Karol Bagh, New Delhi'
      ]
    },
    {
      city: 'Delhi',
      href: 'cities/delhi-chimney-repair.html',
      localities: [
        'Dwarka, Delhi', 'Rohini, Delhi', 'Saket, Delhi',
        'Greater Kailash, Delhi', 'Lajpat Nagar, Delhi', 'Mayur Vihar, Delhi',
        'Janakpuri, Delhi', 'Pitampura, Delhi', 'Vasant Kunj, Delhi',
        'Preet Vihar, Delhi'
      ]
    },
    {
      city: 'Noida',
      href: 'cities/noida-chimney-repair.html',
      localities: [
        'Sector 18, Noida', 'Sector 62, Noida', 'Sector 76, Noida',
        'Sector 137, Noida', 'Sector 50, Noida', 'Sector 15, Noida',
        'Sector 75, Noida', 'Sector 78, Noida', 'Sector 120, Noida',
        'Sector 150, Noida'
      ]
    },
    {
      city: 'Noida Extension',
      href: 'cities/noida-extension-chimney-repair.html',
      localities: [
        'Gaur City 1, Noida Extension', 'Gaur City 2, Noida Extension', 'Techzone 4, Noida Extension',
        'Sector 1, Noida Extension', 'Sector 16B, Noida Extension', 'Panchsheel Greens, Noida Extension',
        'Cherry County, Noida Extension', 'Nirala Estate, Noida Extension', 'Supertech Ecovillage, Noida Extension',
        'Amrapali Dream Valley, Noida Extension'
      ]
    },
    {
      city: 'Greater Noida',
      href: '#contact-section',
      localities: [
        'Pari Chowk, Greater Noida', 'Alpha 1 & 2, Greater Noida', 'Beta 1 & 2, Greater Noida',
        'Gamma 1 & 2, Greater Noida', 'Delta 1 & 2, Greater Noida', 'Omega 1 & 2, Greater Noida',
        'Knowledge Park, Greater Noida', 'Chi & Phi, Greater Noida', 'Zeta & Eta, Greater Noida',
        'Surajpur, Greater Noida'
      ]
    },
    {
      city: 'Ghaziabad',
      href: 'cities/ghaziabad-chimney-repair.html',
      localities: [
        'Indirapuram, Ghaziabad', 'Vaishali, Ghaziabad', 'Vasundhara, Ghaziabad',
        'Raj Nagar Extension, Ghaziabad', 'Crossing Republik, Ghaziabad', 'Kaushambi, Ghaziabad',
        'Kavi Nagar, Ghaziabad', 'Pratap Vihar, Ghaziabad', 'Siddharth Vihar, Ghaziabad',
        'Shastri Nagar, Ghaziabad'
      ]
    },
    {
      city: 'Gurgaon',
      href: 'cities/gurgaon-chimney-repair.html',
      localities: [
        'DLF Phase 1–5, Gurgaon', 'Sushant Lok, Gurgaon', 'Golf Course Road, Gurgaon',
        'Sohna Road, Gurgaon', 'Sector 56, Gurgaon', 'Sector 57, Gurgaon',
        'South City 1 & 2, Gurgaon', 'Palam Vihar, Gurgaon', 'MG Road, Gurgaon',
        'Nirvana Country, Gurgaon'
      ]
    },
    {
      city: 'Faridabad',
      href: 'cities/faridabad-chimney-repair.html',
      localities: [
        'Sector 15, Faridabad', 'Sector 21C, Faridabad', 'NIT Faridabad',
        'Greenfields Colony, Faridabad', 'Charmwood Village, Faridabad', 'Sector 88, Greater Faridabad',
        'Sector 89, Faridabad', 'Sector 14, Faridabad', 'Sector 16, Faridabad',
        'Ballabhgarh, Faridabad'
      ]
    }
  ];

  const listEl = document.getElementById('areasList');
  const searchInput = document.getElementById('areasSearchInput');
  const readMoreBtn = document.getElementById('readMoreAreasBtn');
  const tabsContainer = document.getElementById('areasCityTabs');
  const noAreasMsg = document.getElementById('noAreasMsg');
  if (!listEl) return;

  // Interleave localities round-robin so the default "All NCR" view shows a balanced mix of every NCR city
  const areas = [];
  const maxLen = Math.max(...cityDirectory.map((c) => c.localities.length));
  for (let i = 0; i < maxLen; i++) {
    cityDirectory.forEach((group) => {
      if (group.localities[i]) {
        areas.push({
          name: group.localities[i],
          city: group.city,
          href: group.href
        });
      }
    });
  }

  const initialCount = 24;
  let showingAll = false;
  let activeCity = 'all';

  listEl.innerHTML = '';
  areas.forEach((area) => {
    const li = document.createElement('li');
    li.dataset.city = area.city;
    li.dataset.search = `${area.name} ${area.city}`.toLowerCase();

    const a = document.createElement('a');
    a.href = area.href;
    a.title = `${area.name} — Chimney Repair & Cleaning`;
    a.textContent = area.name;
    if (area.href === '#contact-section') {
      a.addEventListener('click', () => {
        const cityInput = document.querySelector('#contactForm input[name="city"]');
        if (cityInput) cityInput.value = area.name;
      });
    }

    li.appendChild(a);
    listEl.appendChild(li);
  });

  const items = Array.from(listEl.querySelectorAll('li'));

  function updateDisplay() {
    const q = (searchInput?.value || '').toLowerCase().trim();
    const matched = items.filter((li) => {
      const cityOk = activeCity === 'all' || li.dataset.city === activeCity;
      const queryOk = !q || (li.dataset.search || '').includes(q);
      return cityOk && queryOk;
    });

    items.forEach((li) => {
      li.style.display = 'none';
    });

    const limit = q || showingAll ? matched.length : initialCount;
    matched.forEach((li, idx) => {
      li.style.display = idx < limit ? 'block' : 'none';
    });

    if (noAreasMsg) {
      noAreasMsg.style.display = matched.length === 0 ? 'block' : 'none';
    }

    if (readMoreBtn) {
      if (q || matched.length <= initialCount) {
        readMoreBtn.style.display = 'none';
      } else {
        readMoreBtn.style.display = 'inline-block';
        readMoreBtn.textContent = showingAll ? 'Show Less' : `Read More Areas (${matched.length - initialCount}+)`;
      }
    }
  }

  function setActiveCity(city) {
    const tabs = tabsContainer ? Array.from(tabsContainer.querySelectorAll('.area-tab')) : [];
    const targetTab = tabs.find((t) => (t.dataset.city || '').toLowerCase() === String(city || 'all').toLowerCase())
      || tabs.find((t) => t.dataset.city === 'all');
    activeCity = targetTab ? (targetTab.dataset.city || 'all') : 'all';
    showingAll = false;
    tabs.forEach((t) => {
      const isSelected = t === targetTab;
      t.classList.toggle('active', isSelected);
      t.setAttribute('aria-selected', String(isSelected));
    });
    updateDisplay();
  }

  tabsContainer?.addEventListener('click', (e) => {
    const btn = e.target.closest('.area-tab');
    if (!btn) return;
    setActiveCity(btn.dataset.city || 'all');
  });

  document.addEventListener('click', (e) => {
    const cityTrigger = e.target.closest('[data-filter-city]');
    if (!cityTrigger) return;
    const requestedCity = cityTrigger.getAttribute('data-filter-city');
    if (requestedCity) {
      if (searchInput) searchInput.value = '';
      setActiveCity(requestedCity);
    }
  });

  readMoreBtn?.addEventListener('click', () => {
    showingAll = !showingAll;
    updateDisplay();
  });

  searchInput?.addEventListener('input', updateDisplay);

  const initialCityParam = new URLSearchParams(window.location.search).get('city');
  if (initialCityParam) {
    setActiveCity(initialCityParam);
  } else {
    updateDisplay();
  }
}

/* ---------- 8. Animated Stats Counter ---------- */
function initStatsCounter() {
  const section = document.querySelector('.stats-section');
  const numbers = document.querySelectorAll('.stat-number');
  if (!section || !numbers.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        numbers.forEach((el) => {
          const target = parseInt(el.getAttribute('data-target') || '0', 10);
          const step = Math.max(1, Math.ceil(target / 60));
          let current = 0;
          const timer = setInterval(() => {
            current += step;
            if (current >= target) {
              el.textContent = target + '+';
              clearInterval(timer);
            } else {
              el.textContent = current;
            }
          }, 25);
        });
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.3 }
  );

  observer.observe(section);
}

/* ---------- 9. Expert Progress Bars ---------- */
function initExpertProgress() {
  const section = document.getElementById('expertSection');
  if (!section) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const bars = section.querySelectorAll('.expert-progress-bar');
        const percents = section.querySelectorAll('.expert-percentage');

        bars.forEach((bar, i) => {
          const target = parseInt(bar.getAttribute('data-target') || '0', 10);
          bar.style.width = target + '%';
          let count = 0;
          const timer = setInterval(() => {
            if (count <= target) {
              if (percents[i]) percents[i].textContent = count + '%';
              count++;
            } else {
              clearInterval(timer);
            }
          }, 18);
        });
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.3 }
  );

  observer.observe(section);
}

/* ---------- 10. Contact Form & WhatsApp Helper ---------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('contactFeedback');
  const waBtn = document.getElementById('sendWhatsAppBtn');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitLeadForm(form, feedback, 'Contact Service Inquiry');
  });

  waBtn?.addEventListener('click', () => {
    if (!form) return;
    const data = new FormData(form);
    const name = data.get('name');
    const phone = data.get('phone');
    const service = data.get('service');

    if (!name || !phone || !service) {
      setFormFeedback(feedback, 'error', 'Please fill in your Name, Phone, and Service before sending on WhatsApp.');
      return;
    }
    const phoneDigits = normalizePhone(phone);
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setFormFeedback(feedback, 'error', 'Please enter a valid 10-digit mobile number.');
      return;
    }

    let message = 'Kitchen Chimney Service Request - Metro Chimney Service\n\n';
    message += `Name: ${name}\n`;
    message += `Phone: ${phone}\n`;
    if (data.get('city')) message += `City: ${data.get('city')}\n`;
    message += `Service: ${service}\n`;
    if (data.get('message')) message += `Message: ${data.get('message')}\n`;

    window.open(`https://wa.me/${LEAD_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');
  });
}

/* ---------- 10b. Subpage Quick Lead Forms ---------- */
function initSubpageLeadForms() {
  document.querySelectorAll('.lead-capture-form').forEach((form) => {
    const statusEl = form.querySelector('.form-feedback');
    const label = form.getAttribute('data-form-label') || 'Service Booking';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitLeadForm(form, statusEl, label);
    });
  });
}

/* ---------- 11. FAQ Accordion ---------- */
function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-accordion .accordion-item');
  items.forEach((item) => {
    const btn = item.querySelector('.accordion-button');
    btn?.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      items.forEach((other) => other.classList.remove('active'));
      if (!isActive) item.classList.add('active');
    });
  });
}

/* ---------- 12. Footer Accordion, Year & Quick Form ---------- */
function initFooter() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const accItems = document.querySelectorAll('.footer-acc-item');
  accItems.forEach((item) => {
    const btn = item.querySelector('.footer-acc-trigger');
    btn?.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      accItems.forEach((o) => {
        o.classList.remove('is-open');
        const i = o.querySelector('.footer-acc-trigger span:last-child');
        if (i) i.textContent = '+';
      });
      if (!wasOpen) {
        item.classList.add('is-open');
        const i = item.querySelector('.footer-acc-trigger span:last-child');
        if (i) i.textContent = '−';
      }
    });
  });

  const footerForm = document.getElementById('footerServiceForm');
  const statusEl = document.getElementById('footerFormStatus');
  footerForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitLeadForm(footerForm, statusEl, 'Footer Quick Service Request');
  });
}

/* ---------- 13. Back-to-Top & Delayed Booking Popup ---------- */
function initFloatingAndPopup() {
  const topBtn = document.getElementById('backToTopBtn');
  window.addEventListener('scroll', () => {
    if (!topBtn) return;
    topBtn.classList.toggle('visible', window.scrollY > 360);
  });

  topBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const popup = document.getElementById('promoPopup');
  const closeBtn = document.getElementById('promoCloseBtn');
  const bookBtn = document.getElementById('promoBookBtn');

  function getPromoDismissed() {
    try {
      return Boolean(sessionStorage.getItem('metroPromoDismissed'));
    } catch {
      return false;
    }
  }

  function setPromoDismissed() {
    try {
      sessionStorage.setItem('metroPromoDismissed', '1');
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }

  setTimeout(() => {
    const anyModalOpen = Boolean(document.querySelector('#bookingOverlay.open, #brandsOverlay.open'));
    if (popup && !getPromoDismissed() && !anyModalOpen) {
      popup.classList.add('open');
    }
  }, 15000);

  function closePopup() {
    popup?.classList.remove('open');
    setPromoDismissed();
  }

  closeBtn?.addEventListener('click', closePopup);
  bookBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    closePopup();
  });
  popup?.addEventListener('click', (e) => {
    if (e.target === popup) closePopup();
  });
}

function syncModalBodyOverflow() {
  const hasOpenModal = Boolean(document.querySelector('#bookingOverlay.open, #brandsOverlay.open'));
  document.body.style.overflow = hasOpenModal ? 'hidden' : '';
}

/* ---------- 13b. WhatsApp Booking Modal ---------- */
function buildBookingWhatsAppUrl(fields) {
  const lines = [
    'New Chimney Service Booking - Metro Chimney Service',
    '',
    `Name: ${fields.name}`,
    `Phone: ${fields.phone}`,
    `City / Area: ${fields.city}`,
    `Service: ${fields.service}`
  ];
  if (fields.message) {
    lines.push(`Details: ${fields.message}`);
  }
  const text = lines.join('\n');
  return `https://wa.me/${LEAD_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

function initBookingModal() {
  const overlay = document.getElementById('bookingOverlay');
  const closeBtn = document.getElementById('bookingCloseBtn');
  const form = document.getElementById('bookingForm');
  const feedback = document.getElementById('bookingFeedback');
  if (!overlay || !form) return;

  let lastTrigger = null;
  let mouseDownOnOverlay = false;

  function openModal(trigger) {
    lastTrigger = trigger || null;
    const promo = document.getElementById('promoPopup');
    if (promo?.classList.contains('open')) {
      promo.classList.remove('open');
      try {
        sessionStorage.setItem('metroPromoDismissed', '1');
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
    }
    if (feedback) {
      feedback.classList.remove('is-sending', 'is-success', 'is-error');
      feedback.textContent = '';
    }
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    syncModalBodyOverflow();
    const firstInput = form.querySelector('input[name="name"]');
    setTimeout(() => firstInput?.focus(), 60);
  }

  function closeModal() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    syncModalBodyOverflow();
    if (lastTrigger && lastTrigger.isConnected && lastTrigger.offsetParent !== null) {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  overlay.addEventListener('mousedown', (e) => {
    mouseDownOnOverlay = e.target === overlay;
  });

  document.addEventListener('click', (e) => {
    const trigger = e.target instanceof Element ? e.target.closest('[data-open="booking-modal"]') : null;
    if (trigger) {
      e.preventDefault();
      openModal(trigger);
      return;
    }
    if (e.target === overlay && mouseDownOnOverlay) {
      closeModal();
    }
    mouseDownOnOverlay = false;
  });

  closeBtn?.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) {
      closeModal();
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const fields = {
      name: String(formData.get('name') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      city: String(formData.get('city') || '').trim(),
      service: String(formData.get('service') || '').trim(),
      message: String(formData.get('message') || '').trim()
    };

    const requiredOrder = ['name', 'phone', 'city', 'service'];
    const firstMissing = requiredOrder.find((key) => !fields[key]);
    if (firstMissing) {
      setFormFeedback(
        feedback,
        'error',
        'Please fill in your Name, Mobile Number, City/Area, and Service.'
      );
      form.querySelector(`[name="${firstMissing}"]`)?.focus();
      return;
    }

    const phoneDigits = normalizePhone(fields.phone);
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setFormFeedback(feedback, 'error', 'Please enter a valid 10-digit mobile number.');
      form.querySelector('input[name="phone"]')?.focus();
      return;
    }

    const waUrl = buildBookingWhatsAppUrl(fields);
    const popupWin = window.open(waUrl, '_blank');
    if (popupWin) {
      try {
        popupWin.opener = null;
      } catch {
        // Ignore cross-origin opener restriction
      }
    }

    if (feedback) {
      feedback.classList.remove('is-sending', 'is-error');
      feedback.classList.add('is-success');
      feedback.textContent = popupWin
        ? 'Opening WhatsApp with your booking details...'
        : 'Popup was blocked by your browser. Click below to send your booking on WhatsApp:';

      const link = document.createElement('a');
      link.href = waUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'booking-wa-link';
      link.innerHTML = '<i class="fab fa-whatsapp"></i> Open WhatsApp';

      feedback.appendChild(document.createElement('br'));
      feedback.appendChild(link);
    }

    form.reset();
  });
}

/* ---------- 14. Scroll Reveal Animations ---------- */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}
