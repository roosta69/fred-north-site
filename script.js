/* =============================================================
   Fred North — interaction layer
   1. Live time + heading readouts in masthead
   2. Altimeter that ticks with scroll depth
   3. Number count-up in the figures section
   4. Years-since-record auto-update
   ============================================================= */

(() => {
  'use strict';

  /* ---------- 1. Time + heading -------------------------------- */
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  });
  const timeEl = document.querySelector('[data-readout="time"]');
  const hdgEl  = document.querySelector('[data-readout="hdg"]');

  const tickTime = () => {
    if (!timeEl) return;
    const t = fmt.format(new Date());
    timeEl.textContent = `${t} PT`;
  };
  tickTime();
  setInterval(tickTime, 15_000);

  /* a slow drifting heading — purely typographic flavour */
  let hdg = 270;
  setInterval(() => {
    hdg = (hdg + 1) % 360;
    if (hdgEl) hdgEl.textContent = String(hdg).padStart(3, '0');
  }, 4_200);

  /* ---------- 2. Altimeter ------------------------------------- */
  const altEl = document.querySelector('[data-readout="alt"]');
  const MAX_ALT = 42_500;          // matches Fred's record
  const formatAlt = (n) => {
    const padded = String(Math.round(n)).padStart(5, '0');
    return `${padded.slice(0, 2)} ${padded.slice(2)}`;
  };

  const updateAltimeter = () => {
    if (!altEl) return;
    const doc = document.documentElement;
    const scrolled = window.scrollY;
    const max = (doc.scrollHeight - window.innerHeight) || 1;
    const pct = Math.min(1, Math.max(0, scrolled / max));
    const alt = pct * MAX_ALT;
    altEl.textContent = formatAlt(alt);
  };

  updateAltimeter();
  window.addEventListener('scroll', updateAltimeter, { passive: true });
  window.addEventListener('resize', updateAltimeter);

  /* ---------- 3. Number count-up ------------------------------- */
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const animateCount = (el) => {
    const target = parseInt(el.dataset.count || '0', 10);
    if (Number.isNaN(target)) return;
    const duration = 1400;
    const start = performance.now();
    const original = el.textContent;

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const v = Math.round(easeOut(t) * target);
      el.textContent = v.toLocaleString('en-US');
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = original; // restore original formatting (e.g. "15,000")
    };
    requestAnimationFrame(step);
  };

  const figures = document.querySelectorAll('.figure__num[data-count]');
  if (figures.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    figures.forEach((f) => io.observe(f));
  }

  /* ---------- 4. Years since altitude record ------------------ */
  const recordYearsEl = document.querySelector('[data-readout="record-years"]');
  if (recordYearsEl) {
    const recordYear = 2002;
    const years = new Date().getFullYear() - recordYear;
    recordYearsEl.textContent = String(years);
  }

  /* ---------- font-load class --------------------------------- */
  if (document.fonts && document.fonts.ready) {
    document.documentElement.classList.add('fonts-loading');
    document.fonts.ready.then(() => {
      document.documentElement.classList.remove('fonts-loading');
      document.documentElement.classList.add('fonts-loaded');
    });
  }
})();
