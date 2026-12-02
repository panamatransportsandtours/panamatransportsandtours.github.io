// ============================================================================
// PTT PANAMÁ — Interactive Quick Quote Widget (ES/EN) + GA4 whatsapp_click Tracking
// Works standalone on all 8 service landing pages AND on homepages (/ & /en/).
// Pricing Policy: Direct personalized WhatsApp quotes (+507 6997-5382), zero hardcoded prices.
// ============================================================================

const WA_PHONE = '50769975382';

const QUICK_SERVICES = [
  {
    id: 'pty-city',
    es: 'Traslado Aeropuerto PTY ↔ Ciudad de Panamá',
    en: 'Tocumen Airport (PTY) ↔ Panama City Transfer',
  },
  {
    id: 'pty-playa-bonita',
    es: 'Traslado Aeropuerto PTY ↔ Playa Bonita',
    en: 'Tocumen Airport (PTY) ↔ Playa Bonita Transfer',
  },
  {
    id: 'city-canal',
    es: 'City Tour Privado + Canal de Panamá (Miraflores)',
    en: 'Private City Tour + Panama Canal (Miraflores)',
  },
  {
    id: 'stopover',
    es: 'Tour Escala Panamá (Stopover PTY + Albrook Mall)',
    en: 'Panama Stopover / Layover Tour (PTY + Albrook Mall)',
  },
  {
    id: 'san-blas',
    es: 'Tour Privado a San Blas (Guna Yala)',
    en: 'San Blas Islands Day Tour (Guna Yala)',
  },
  {
    id: 'gatun-lake',
    es: 'Tour Lago Gatún / Isla de los Monos',
    en: 'Gatun Lake / Monkey Island Boat Tour',
  },
  {
    id: 'executive-hourly',
    es: 'Transporte Ejecutivo Privado por Horas',
    en: 'Hourly Executive Chauffeur Service',
  },
];

const COPY = {
  es: {
    eyebrow: '⚡ COTIZADOR RÁPIDO · RESPUESTA EN MINUTOS',
    title: 'Cotiza tu Traslado o Tour en 10 Segundos',
    subtitle: 'Elige servicio, pasajeros (Honda Odyssey VIP 1–6 pax) y fecha — te abrimos WhatsApp listo para recibir tu tarifa directa.',
    serviceLabel: 'Tipo de servicio',
    paxLabel: 'Pasajeros (1 a 6)',
    paxUnit: (n) => (n === 1 ? '1 pasajero' : `${n} pasajeros`),
    dateLabel: 'Fecha aproximada',
    dateFallback: 'Por definir',
    summaryPrefix: 'Resumen listo:',
    vehicleBadge: 'Honda Odyssey VIP · Servicio privado',
    cta: 'Reservar / Cotizar por WhatsApp',
    waMsg: ({ service, pax, date }) =>
      `Hola PTT Panamá 👋 Quiero cotizar y consultar disponibilidad:\n• Servicio: ${service}\n• Pasajeros: ${pax} (Honda Odyssey VIP)\n• Fecha aproximada: ${date}\n• Idioma: Español\n¿Me comparten la tarifa directa, por favor?`,
  },
  en: {
    eyebrow: '⚡ INSTANT QUICK QUOTE · FAST 24/7 REPLY',
    title: 'Quote Your Transfer or Tour in 10 Seconds',
    subtitle: 'Pick your service, passengers (VIP Honda Odyssey 1–6 pax), and approximate date — WhatsApp opens pre-filled for your direct rate.',
    serviceLabel: 'Service type',
    paxLabel: 'Passengers (1 to 6)',
    paxUnit: (n) => (n === 1 ? '1 passenger' : `${n} passengers`),
    dateLabel: 'Approximate date',
    dateFallback: 'Flexible date',
    summaryPrefix: 'Ready to send:',
    vehicleBadge: 'VIP Honda Odyssey · Private service',
    cta: 'Book / Quote via WhatsApp',
    waMsg: ({ service, pax, date }) =>
      `Hi PTT Panama 👋 I'd like a direct quote & availability check:\n• Service: ${service}\n• Passengers: ${pax} (VIP Honda Odyssey)\n• Approximate date: ${date}\n• Language: English\nCould you please share your best direct rate?`,
  },
};

function getPageLang(el) {
  const explicit = el?.dataset?.lang || document.documentElement.lang || 'es';
  return explicit.toLowerCase().startsWith('en') ? 'en' : 'es';
}

function getDefaultDateISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDisplayDate(iso, lang) {
  if (!iso) return COPY[lang].dateFallback;
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return lang === 'en' ? `${parts[1]}/${parts[2]}/${parts[0]}` : `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function trackWhatsAppClick(service = 'general', lang = getPageLang()) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'whatsapp_click', {
      event_category: 'conversion',
      service,
      language: lang,
      page_path: window.location.pathname,
    });
  }
}

window.pttTrackWhatsApp = trackWhatsAppClick;

function mountQuickQuoteWidget(host) {
  if (!host || host.dataset.qqMounted === '1') return;
  host.dataset.qqMounted = '1';

  const lang = getPageLang(host);
  const t = COPY[lang];
  const defaultService = host.dataset.defaultService || 'pty-city';
  const compact = host.dataset.compact === 'true';

  const state = {
    serviceId: QUICK_SERVICES.some((s) => s.id === defaultService) ? defaultService : 'pty-city',
    pax: 2,
    date: getDefaultDateISO(),
  };

  const uid = `qq-${Math.random().toString(36).slice(2, 7)}`;

  host.innerHTML = `
    <div class="qq-card ${compact ? 'qq-card-compact' : ''}">
      <div class="qq-head">
        <div>
          <span class="eyebrow qq-eyebrow">${t.eyebrow}</span>
          <h2 class="qq-title">${t.title}</h2>
          <p class="qq-subtitle">${t.subtitle}</p>
        </div>
        <span class="qq-fleet-pill">🚐 ${t.vehicleBadge}</span>
      </div>

      <div class="qq-controls-grid">
        <div class="qq-field qq-field-service">
          <label for="${uid}-service">${t.serviceLabel}</label>
          <select id="${uid}-service" data-qq-service>
            ${QUICK_SERVICES.map(
              (s) => `<option value="${s.id}" ${s.id === state.serviceId ? 'selected' : ''}>${s[lang]}</option>`
            ).join('')}
          </select>
        </div>

        <div class="qq-field">
          <span class="qq-label">${t.paxLabel}</span>
          <div class="stepper qq-stepper">
            <button type="button" data-qq-pax="-1" aria-label="${lang === 'en' ? 'Decrease passengers' : 'Disminuir pasajeros'}">−</button>
            <strong class="tabular" data-qq-pax-val>${state.pax}</strong>
            <button type="button" data-qq-pax="1" aria-label="${lang === 'en' ? 'Increase passengers' : 'Aumentar pasajeros'}">+</button>
          </div>
        </div>

        <div class="qq-field">
          <label for="${uid}-date">${t.dateLabel}</label>
          <input type="date" id="${uid}-date" data-qq-date value="${state.date}" />
        </div>
      </div>

      <div class="qq-summary-bar">
        <div class="qq-summary-text">
          <small>${t.summaryPrefix}</small>
          <strong data-qq-summary></strong>
        </div>
        <a
          href="#"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-whatsapp btn-lg qq-submit-btn"
          data-qq-submit
          data-wa-service="${state.serviceId}"
        >
          💬 ${t.cta} ↗
        </a>
      </div>
    </div>
  `;

  const serviceEl = host.querySelector('[data-qq-service]');
  const paxValEl = host.querySelector('[data-qq-pax-val]');
  const dateEl = host.querySelector('[data-qq-date]');
  const summaryEl = host.querySelector('[data-qq-summary]');
  const submitBtn = host.querySelector('[data-qq-submit]');

  function sync() {
    const svcObj = QUICK_SERVICES.find((s) => s.id === state.serviceId) || QUICK_SERVICES[0];
    const svcLabel = svcObj[lang];
    const paxText = t.paxUnit(state.pax);
    const dateText = formatDisplayDate(state.date, lang);

    if (paxValEl) paxValEl.textContent = String(state.pax);
    if (summaryEl) {
      summaryEl.textContent = `${svcLabel} · ${paxText} · ${dateText}`;
    }

    const msg = t.waMsg({ service: svcLabel, pax: paxText, date: dateText });
    if (submitBtn) {
      submitBtn.href = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(msg)}`;
      submitBtn.dataset.waService = `quick_quote:${state.serviceId}`;
    }
  }

  serviceEl?.addEventListener('change', (e) => {
    state.serviceId = e.target.value;
    sync();
  });

  host.querySelectorAll('[data-qq-pax]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.qqPax || 0);
      state.pax = Math.max(1, Math.min(6, state.pax + delta));
      sync();
    });
  });

  dateEl?.addEventListener('change', (e) => {
    state.date = e.target.value;
    sync();
  });

  sync();
}

function bindGlobalWhatsAppTracking() {
  if (document.documentElement.dataset.pttWaTracked === '1') return;
  document.documentElement.dataset.pttWaTracked = '1';

  document.addEventListener('click', (event) => {
    const trigger = event.target?.closest?.('a[href*="wa.me"], [data-wa-service], #quote-wa-link');
    if (!trigger) return;
    const service =
      trigger.dataset?.waService ||
      (trigger.id === 'quote-wa-link' ? 'full_quote_builder' : 'direct_whatsapp');
    trackWhatsAppClick(service, getPageLang(trigger));
  });
}

function initQuickQuoteAndTracking() {
  document.querySelectorAll('[data-quick-quote]').forEach(mountQuickQuoteWidget);
  bindGlobalWhatsAppTracking();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initQuickQuoteAndTracking);
} else {
  initQuickQuoteAndTracking();
}
