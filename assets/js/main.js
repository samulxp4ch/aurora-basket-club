/* =========================================================
   AURORA BASKET CLUB — main.js
   Navegación, interacciones y simuladores de la demo
   ========================================================= */

(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const body = document.body;
  const WA_NUMBER = $('meta[name="aurora-whatsapp"]')?.content || '34600000000';
  const waLink = (message) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;

  /* ---------- Header y navegación móvil ---------- */
  const header = $('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const navToggle = $('.nav-toggle');
  const siteNav = $('#site-nav');
  const closeNav = () => {
    if (!navToggle) return;
    body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menú');
  };

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = body.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    });

    siteNav.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });

    document.addEventListener('click', (event) => {
      if (body.classList.contains('nav-open') && !event.target.closest('.site-header')) closeNav();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeNav();
    });
  }

  /* ---------- Aparición de bloques ---------- */
  const revealItems = $$('[data-reveal]');
  if (revealItems.length) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('IntersectionObserver' in window && !reduceMotion) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
      revealItems.forEach((item) => observer.observe(item));
    } else {
      revealItems.forEach((item) => item.classList.add('is-in'));
    }
  }

  /* ---------- Diagrama del método ---------- */
  const methodItems = $$('.method-item');
  const courtNodes = $$('.court-node');
  if (methodItems.length && courtNodes.length) {
    const setStep = (step) => {
      methodItems.forEach((item) => item.classList.toggle('is-active', item.dataset.step === step));
      courtNodes.forEach((node) => node.classList.toggle('is-active', node.dataset.node === step));
    };
    methodItems.forEach((item) => {
      ['mouseenter', 'focusin', 'click'].forEach((eventName) => {
        item.addEventListener(eventName, () => setStep(item.dataset.step));
      });
    });
    setStep('1');
  }

  /* ---------- Pestañas de categorías ---------- */
  const tabButtons = $$('.tab-button');
  const tabPanels = $$('.tab-panel');

  const activateTab = (categoryId, options = {}) => {
    const button = $(`#tab-${categoryId}`) || tabButtons.find((item) => item.getAttribute('aria-controls') === `categoria-${categoryId}`);
    if (!button) return;
    const panelId = button.getAttribute('aria-controls');

    tabButtons.forEach((item) => {
      const selected = item === button;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      item.classList.toggle('is-active', selected);
    });

    tabPanels.forEach((panel) => {
      const active = panel.id === panelId;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });

    if (options.focus) button.focus();
    if (options.updateHash) {
      try { history.replaceState(null, '', `#${panelId}`); } catch (error) { /* file:// puede bloquearlo */ }
    }
  };

  if (tabButtons.length && tabPanels.length) {
    tabButtons.forEach((button) => {
      button.addEventListener('click', () => {
        activateTab(button.id.replace('tab-', ''), { updateHash: true });
      });
    });

    const tabList = $('.tab-list');
    if (tabList) {
      tabList.addEventListener('keydown', (event) => {
        const currentIndex = tabButtons.indexOf(document.activeElement);
        if (currentIndex === -1) return;
        let nextIndex = currentIndex;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabButtons.length;
        else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabButtons.length) % tabButtons.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = tabButtons.length - 1;
        else return;
        event.preventDefault();
        const nextButton = tabButtons[nextIndex];
        activateTab(nextButton.id.replace('tab-', ''), { focus: true, updateHash: true });
      });
    }

    const openFromHash = () => {
      if (!location.hash.startsWith('#categoria-')) return;
      const categoryId = location.hash.replace('#categoria-', '');
      activateTab(categoryId);
      const panel = $(`#categoria-${categoryId}`);
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    openFromHash();
    window.addEventListener('hashchange', openFromHash);
  }

  /* ---------- Buscador por año de nacimiento ---------- */
  const finderForm = $('[data-finder]');
  const birthYear = $('#birth-year');
  const finderResult = $('#finder-result');

  if (finderForm && birthYear && finderResult) {
    const yearMap = {
      2022: 'baby', 2021: 'baby',
      2020: 'benjamines', 2019: 'benjamines',
      2018: 'alevines', 2017: 'alevines',
      2016: 'infantiles', 2015: 'infantiles',
      2014: 'cadetes', 2013: 'cadetes',
      2012: 'juniors', 2011: 'juniors',
      2010: 'sub18', 2009: 'sub18',
      2008: 'sub21', 2007: 'sub21', 2006: 'sub21', 2005: 'sub21',
      2004: 'mayores',
    };

    const renderFinder = () => {
      const year = birthYear.value;
      if (!year) {
        finderResult.textContent = 'Selecciona un año para ver tu categoría y horario.';
        return;
      }

      const categoryId = Number(year) <= 2004 ? 'mayores' : yearMap[year];
      const button = categoryId ? $(`#tab-${categoryId}`) : null;
      const panel = categoryId ? $(`#categoria-${categoryId}`) : null;

      if (!button || !panel) {
        finderResult.textContent = 'No encontramos una categoría para ese año. Escríbenos y te ayudamos a elegir.';
        return;
      }

      const name = button.querySelector('span')?.textContent.trim() || 'Categoría';
      const ages = button.querySelector('small')?.textContent.trim() || '';
      const schedule = $$('.schedule-row', panel).map((row) => {
        const day = row.querySelector('.schedule-day')?.textContent.trim();
        const time = row.querySelector('.schedule-time')?.textContent.trim();
        const venue = row.querySelector('.schedule-venue')?.textContent.trim();
        return `${day} · ${time} · ${venue}`;
      });

      finderResult.innerHTML = `<strong>${name}</strong> <span>(${ages})</span><br>${schedule.join('<br>')}<br><a href="#categoria-${categoryId}">Ver ficha completa y reservar ↗</a>`;
    };

    finderForm.addEventListener('submit', (event) => {
      event.preventDefault();
      renderFinder();
    });
    birthYear.addEventListener('change', renderFinder);

    finderResult.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#categoria-"]');
      if (!link) return;
      event.preventDefault();
      const categoryId = link.getAttribute('href').replace('#categoria-', '');
      activateTab(categoryId, { updateHash: true });
      $(`#categoria-${categoryId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------- Calculadora de tarifas ---------- */
  const calcGroup = $('#calc-group');
  const calcMode = $('#calc-mode');
  const calcPronto = $('#calc-pronto');
  const calcSiblings = $('#calc-siblings');
  const calcPrice = $('#calc-price');
  const calcDetail = $('#calc-detail');
  const calcTotal = $('#calc-total');
  const calcWa = $('#calc-wa');
  const pricingScript = $('#pricing-data');

  if (calcGroup && calcMode && calcPrice && pricingScript) {
    let pricingData = [];
    try { pricingData = JSON.parse(pricingScript.textContent); } catch (error) { pricingData = []; }

    if (pricingData.length) {
      const findGroup = (id) => pricingData.find((row) => row.id === id) || pricingData[0];

      const fillModes = () => {
        const group = findGroup(calcGroup.value);
        calcMode.innerHTML = '';
        const baseOption = document.createElement('option');
        baseOption.value = 'base';
        baseOption.textContent = group.sessions;
        calcMode.appendChild(baseOption);
        group.options.forEach((option) => {
          const item = document.createElement('option');
          item.value = option.label;
          item.textContent = option.label;
          calcMode.appendChild(item);
        });
      };

      const updateCalc = () => {
        const group = findGroup(calcGroup.value);
        const isBase = calcMode.value === 'base';
        const option = group.options.find((item) => item.label === calcMode.value);
        const prontoApplied = isBase && Boolean(calcPronto?.checked);
        const basePrice = isBase ? (prontoApplied ? group.pronto : group.plena) : (option?.price ?? group.pronto);
        const siblings = Number(calcSiblings?.value || 1);
        const discount = siblings === 2 ? 0.2 : siblings === 3 ? 0.4 : 0;
        const monthly = Math.round(basePrice * (1 - discount));
        const inscription = group.inscription;
        const total = monthly + inscription;
        const modeLabel = isBase ? group.sessions : calcMode.value;
        const discountLabel = discount ? ` · ${Math.round(discount * 100)}% hermanos` : '';
        const priceLabel = prontoApplied ? 'pronto pago' : isBase ? 'tarifa plena' : 'tarifa de opción';

        calcPrice.innerHTML = `${monthly} € <span>/mes</span>`;
        calcDetail.textContent = `${group.name} · ${modeLabel} · ${priceLabel}${discountLabel}`;
        calcTotal.innerHTML = `Primer mes: <strong>${total} €</strong> (incluye inscripción de ${inscription} €)`;

        if (calcWa) {
          const message = `Hola, Aurora Basket Club. Quiero información sobre la tarifa de ${group.name}, ${modeLabel}${prontoApplied ? ', con pronto pago' : ''}${discount ? `, con descuento de hermanos del ${Math.round(discount * 100)}%` : ''}. La estimación es ${monthly} €/mes.`;
          calcWa.href = waLink(message);
        }
      };

      fillModes();
      updateCalc();
      calcGroup.addEventListener('change', () => { fillModes(); updateCalc(); });
      calcMode.addEventListener('change', updateCalc);
      calcPronto?.addEventListener('change', updateCalc);
      calcSiblings?.addEventListener('change', updateCalc);
    }
  }

  /* ---------- Filtros de noticias ---------- */
  const newsGrid = $('[data-news-grid]');
  const filterButtons = $$('.filter-btn');
  const newsCards = newsGrid ? $$('.news-card', newsGrid) : [];
  const newsEmpty = $('[data-news-empty]');

  if (newsGrid && filterButtons.length && newsCards.length) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        filterButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        let visible = 0;
        newsCards.forEach((card) => {
          const show = filter === 'all' || card.dataset.category === filter;
          card.hidden = !show;
          if (show) visible += 1;
        });
        newsGrid.classList.toggle('is-filtered', filter !== 'all');
        newsEmpty?.classList.toggle('is-visible', visible === 0);
      });
    });
  }

  /* ---------- Formulario de contacto ---------- */
  const contactForm = $('[data-contact-form]');
  const formSuccess = $('[data-form-success]');
  const successMessage = $('[data-success-message]');
  const successWa = $('[data-success-wa]');

  if (contactForm && formSuccess && successMessage && successWa) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const data = new FormData(contactForm);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const year = String(data.get('birth-year') || '').trim();
      const subject = String(data.get('subject') || '').trim();
      const message = String(data.get('message') || '').trim();

      const lines = [
        'Hola, Aurora Basket Club.',
        `Soy ${name}.`,
        `Asunto: ${subject}.`,
        year ? `Año de nacimiento del jugador: ${year}.` : '',
        phone ? `Teléfono: ${phone}.` : '',
        `Email: ${email}.`,
        '',
        message,
      ].filter(Boolean);

      const text = lines.join('\n');
      successMessage.textContent = text;
      successWa.href = waLink(text);
      formSuccess.classList.add('is-visible');
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  /* ---------- Fechas de próximos partidos ---------- */
  const fixtureDays = $$('[data-fixture-day]');
  if (fixtureDays.length) {
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    fixtureDays.forEach((element) => {
      const targetDay = element.dataset.fixtureDay === 'sabado' ? 6 : 0;
      const label = targetDay === 6 ? 'Sábado' : 'Domingo';
      const today = new Date();
      const diff = (targetDay - today.getDay() + 7) % 7;
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + diff);
      element.textContent = `${label} ${date.getDate()} ${months[date.getMonth()]}`;
    });
  }

  /* ---------- Navegación activa ---------- */
  const currentFile = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
  const rootPages = ['index.html', 'clases.html', 'club.html', 'entrenadores.html', 'noticias.html', 'contacto.html'];
  const isArticle = !rootPages.includes(currentFile);
  $$('.site-nav a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('#')) return;
    const file = href.split('#')[0];
    if (file === currentFile || (isArticle && file === 'noticias.html')) {
      link.setAttribute('aria-current', 'page');
    }
  });

  /* ---------- Año del footer ---------- */
  $$('[data-year]').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  /* ---------- Compartir noticias ---------- */
  $$('[data-copy-link]').forEach((button) => {
    button.addEventListener('click', async () => {
      const original = button.textContent;
      try {
        await navigator.clipboard.writeText(location.href);
        button.textContent = 'Enlace copiado';
      } catch (error) {
        window.prompt('Copia el enlace de esta noticia:', location.href);
      }
      window.setTimeout(() => { button.textContent = original; }, 2200);
    });
  });

  $$('[data-share-wa]').forEach((link) => {
    link.href = `https://wa.me/?text=${encodeURIComponent(`${document.title} ${location.href}`)}`;
  });
})();
