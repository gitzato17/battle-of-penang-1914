/* ==========================================================================
   Battle of Penang (1914) — Interactive Behavior
   Handles mobile navigation, scroll reveal, timeline filtering,
   tactical raid stepper, and editable Group Members persistence.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initScrollReveal();
  initTimelineFilter();
  initCharacterFilter();
  initRaidStepper();
  initMemberEditor();
});

/* 1. Responsive Mobile Navigation */
function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('primary-nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.textContent = isOpen ? 'CLOSE' : 'MENU';
  });
}

/* 2. Gentle Scroll Reveal */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((el) => observer.observe(el));
}

/* 3. Chronology Page: Phase Filter */
function initTimelineFilter() {
  const filterBtns = document.querySelectorAll('[data-phase-filter]');
  const items = document.querySelectorAll('.timeline-item[data-phase]');
  if (!filterBtns.length || !items.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPhase = btn.getAttribute('data-phase-filter');

      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      items.forEach((item) => {
        const itemPhase = item.getAttribute('data-phase');
        const show = targetPhase === 'all' || itemPhase === targetPhase;
        item.classList.toggle('hidden', !show);
      });
    });
  });
}

/* 3b. Important Characters Page: Faction Filter */
function initCharacterFilter() {
  const filterBtns = document.querySelectorAll('[data-faction-filter]');
  const cards = document.querySelectorAll('.character-card[data-faction]');
  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-faction-filter');

      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach((card) => {
        const faction = card.getAttribute('data-faction');
        const show = target === 'all' || faction === target;
        card.classList.toggle('hidden', !show);
      });
    });
  });
}

/* 4. Chronology Page: Tactical Step-by-Step Raid Viewer */
function initRaidStepper() {
  const tabs = document.querySelectorAll('[data-step-id]');
  const titleEl = document.getElementById('stepper-title');
  const descEl = document.getElementById('stepper-desc');
  const metaEl = document.getElementById('stepper-meta');
  if (!tabs.length || !titleEl || !descEl || !metaEl) return;

  const steps = {
    '1': {
      meta: '04:30 AM · NORTH CHANNEL APPROACH',
      title: 'The Four-Funnel Disguise',
      desc: 'Rigged with a dummy fourth canvas-and-wood smokestack to resemble the British light cruiser HMS Yarmouth, SMS Emden glides silently into Penang Roads under full radio silence while George Town remains brightly lit.'
    },
    '2': {
      meta: '05:18 AM · GEORGE TOWN ANCHORAGE (270 METRES)',
      title: 'First Torpedo & Broadside on Zhemchug',
      desc: 'Passing within 270 metres of the anchored Russian protected cruiser Zhemchug, Captain Karl von Müller hoists the Imperial German naval ensign, launches a starboard torpedo into her stern, and rakes the superstructure with 10.5 cm shells.'
    },
    '3': {
      meta: '05:28 AM · MAGAZINE EXPLOSION',
      title: 'Second Torpedo Sinks the Russian Cruiser',
      desc: 'Emden turns sharply inside the harbour and fires a second torpedo that penetrates beneath Zhemchug’s bridge and forward magazine. A catastrophic explosion breaks the cruiser in two; she sinks rapidly with 88 killed and 121 wounded.'
    },
    '4': {
      meta: '07:00 AM · OFF MUKA HEAD, NORTHWEST PENANG',
      title: 'Encounter & Sinking of French Destroyer Mousquet',
      desc: 'Exiting the harbour past ineffective fire from D’Iberville and Fronde, Emden intercepts the returning French destroyer Mousquet. Outgunned and surprised, Mousquet fires two torpedoes that miss before Emden’s salvos sink her; Müller pauses to rescue 36 French survivors.'
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.getAttribute('data-step-id');
      const data = steps[id];
      if (!data) return;

      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      metaEl.textContent = data.meta;
      titleEl.textContent = data.title;
      descEl.textContent = data.desc;
    });
  });
}

/* 5. Group Members Page: Optional Inline Team Editor (saves to localStorage) */
function initMemberEditor() {
  const editToggle = document.getElementById('toggle-edit-members');
  const resetBtn = document.getElementById('reset-members');
  const container = document.getElementById('members-editable-root');
  if (!editToggle || !container) return;

  const STORAGE_KEY = 'penang1914_group4_members_v2';
  const editableFields = container.querySelectorAll('[data-field-key]');

  // Restore saved edits if present
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    editableFields.forEach((el) => {
      const key = el.getAttribute('data-field-key');
      if (saved[key]) {
        el.textContent = saved[key];
      }
    });
  } catch (_) {
    // Ignore storage access restrictions
  }

  let editing = false;

  editToggle.addEventListener('click', () => {
    editing = !editing;
    container.classList.toggle('editable-active', editing);

    editableFields.forEach((el) => {
      el.setAttribute('contenteditable', String(editing));
    });

    if (editing) {
      editToggle.textContent = 'Save Team Details';
      editToggle.classList.remove('btn-outline-dark');
      editToggle.classList.add('btn-primary');
    } else {
      const payload = {};
      editableFields.forEach((el) => {
        const key = el.getAttribute('data-field-key');
        payload[key] = el.textContent.trim();
      });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (_) {}
      editToggle.textContent = 'Edit Member Details';
      editToggle.classList.remove('btn-primary');
      editToggle.classList.add('btn-outline-dark');
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {}
      window.location.reload();
    });
  }
}
