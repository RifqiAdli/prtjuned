/* =========================================================================
   KONTEN: edit daftar di bawah ini, sisanya tidak perlu disentuh.
   ========================================================================= */

// Karya. Tiap karya punya daftar foto render; yang pertama jadi sampul kartu.
//   images : foto render (WebP). Tulis { src, contain: true } untuk gambar berlatar transparan.
//   client : nama klien. Opsional.
//   models : file GLB per mode ({ textured, wire, clay }). Kalau diisi, panel detail menampilkan
//            model 3D yang bisa diputar, bukan galeri foto. Opsional, begitu juga poly/format/software.
//   video  : preview turntable (MP4 pendek tanpa suara), diputar saat hover. Opsional.
//   iosSrc : file USDZ untuk AR di iPhone. Opsional.
const shots = (slug, count, contain = []) => Array.from({ length: count }, (_, i) => (
  { src: `assets/works/${slug}-${i + 1}.webp`, contain: contain.includes(i + 1) }
));

const WORKS = [
  { title: 'Extra Joss Ultimate', category: 'Brand Projects', client: 'Extra Joss',
    desc: 'Branded entrance gate, event booth, can prop, and character outfit.',
    images: shots('extra-joss', 4) },
  { title: 'GoPay', category: 'Brand Projects', client: 'GoPay',
    desc: 'Event booth, gift box set, coin badge, and gift prop.',
    images: shots('gopay', 4, [1, 2, 3]) },
  { title: 'Nature Design', category: 'Environments',
    desc: 'Forest and village environment with ponds, paths, and dense vegetation.',
    images: shots('nature', 6) },
  { title: 'Somethinc', category: 'Brand Projects', client: 'Somethinc',
    desc: 'Logo badge, photo frame, and accessory props.',
    images: shots('somethinc', 3, [2, 3]) },
  { title: 'Concert Map', category: 'Environments',
    desc: 'Night-time concert venue with a main stage and lit booth area.',
    images: shots('concert', 2) },
  { title: 'By.U', category: 'Brand Projects', client: 'By.U',
    desc: 'Drink stall, service counter, and two-storey booth.',
    images: shots('byu', 3, [1]) },
  { title: 'City Building', category: 'Environments',
    desc: 'Modular city buildings and a full street front.',
    images: shots('city', 3) },
  { title: 'Pigeon Teens', category: 'Brand Projects', client: 'Pigeon Teens',
    desc: 'Event stage, tribune seating, dome, and entrance gate.',
    images: shots('pigeon-teens', 4) },
  { title: 'Interior Design', category: 'Environments',
    desc: 'Lounge, meeting room, and bedroom interiors.',
    images: shots('interior', 3) },
  { title: 'Motion Ime', category: 'Brand Projects', client: 'Motion Ime',
    desc: 'Booth tents, entrance gates, stage, and a row of display stands.',
    images: shots('motion-ime', 5, [1, 5]) },
  { title: 'Exterior Design', category: 'Environments',
    desc: 'House exterior and a commercial block with parking.',
    images: shots('exterior', 2) },
  { title: '3D Assets', category: 'Props',
    desc: 'Food tray, matchbox, bucket, and a character holding a tray.',
    images: shots('assets', 4) },
  { title: 'Horror Game', category: 'Props',
    desc: 'Props for a horror game.',
    images: shots('horror', 2) },
];

/* ========================================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

/* ---------- Hero: hanya model ini yang dimuat saat halaman dibuka ---------- */
(() => {
  const model = $('#hero-model');
  const conn = navigator.connection;
  const slow = !!conn && (conn.saveData || /(^|-)(2g|3g)$/.test(conn.effectiveType || ''));
  const phone = matchMedia('(max-width: 760px)').matches;
  if (phone && slow) {
    // Koneksi lambat di HP: cukup gambar poster, model tidak diunduh.
    const img = new Image();
    img.src = model.getAttribute('poster');
    img.alt = model.getAttribute('alt');
    img.style.cssText = 'width:100%;height:100%;object-fit:contain';
    model.replaceWith(img);
    $('.hero').classList.add('no-model');
  } else {
    model.setAttribute('src', model.dataset.src);
  }
})();

/* ---------- Navbar ---------- */
(() => {
  const nav = $('#nav'), toggle = $('.nav__toggle'), links = $$('.nav__menu a');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Close' : 'Menu';
  });
  links.forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Menu';
  }));

  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
      const a = byId.get(e.target.id);
      if (a) { a.classList.add('is-active'); a.setAttribute('aria-current', 'true'); }
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  byId.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
})();

/* ---------- Statistik: hitung naik sekali ---------- */
(() => {
  const nums = $$('[data-count]');
  if (reducedMotion || !nums.length) return;
  nums.forEach((n) => { n.textContent = '0'; });
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const end = +e.target.dataset.count, t0 = performance.now(), dur = 1300;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        e.target.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }, { threshold: 0.6 });
  nums.forEach((n) => io.observe(n));
})();

/* ---------- Fade-up ---------- */
(() => {
  const items = $$('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) { items.forEach((n) => n.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { threshold: 0.12 });
  items.forEach((n) => io.observe(n));
})();

/* ---------- Detail karya (modal) ---------- */
const Detail = (() => {
  const dialog = $('#modal'), model = $('#modal-model'), modes = $$('.modes button');
  const gallery = $('#gallery'), shot = $('#gallery-img'), thumbs = $('#gallery-thumbs');
  const gPrev = $('#gallery-prev'), gNext = $('#gallery-next'), hint = $('#modal-hint');
  let current = null, index = 0;

  const setRow = (id, value) => { const n = $(id); n.textContent = value || ''; n.closest('div').hidden = !value; };

  const setMode = (mode, keepCamera) => {
    if (!current || !current.models || !current.models[mode]) return;
    modes.forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    let orbit = null;
    if (keepCamera) { try { orbit = model.getCameraOrbit(); } catch (_) {} }
    if (orbit) {
      model.addEventListener('load', () => {
        model.cameraOrbit = `${orbit.theta}rad ${orbit.phi}rad auto`;
        if (model.jumpCameraToGoal) model.jumpCameraToGoal();
      }, { once: true });
    }
    model.setAttribute('src', current.models[mode]);
  };

  const showShot = (i) => {
    const list = current.images;
    index = (i + list.length) % list.length;
    shot.src = list[index].src;
    shot.alt = `${current.title}, render ${index + 1} of ${list.length}`;
    $$('button', thumbs).forEach((b, n) => b.setAttribute('aria-current', n === index));
    hint.textContent = `${index + 1} / ${list.length}`;
  };

  const open = (work) => {
    current = work;
    const is3d = !!work.models;
    $('#modal-cat').textContent = work.category;
    $('#modal-title').textContent = work.title;
    const client = $('#modal-client');
    client.textContent = work.client ? 'Created for ' + work.client : '';
    client.hidden = !work.client;
    $('#modal-desc').textContent = work.desc || '';
    setRow('#modal-poly', work.poly);
    setRow('#modal-format', work.format);
    setRow('#modal-software', work.software);
    $('#modal-specs').hidden = !(work.poly || work.format || work.software);

    model.hidden = !is3d;
    gallery.hidden = is3d;
    $('.modes').hidden = true;
    if (is3d) {
      model.setAttribute('alt', `3D model: ${work.title}. Drag to rotate, scroll to zoom.`);
      const poster = work.images && work.images[0] && work.images[0].src;
      if (poster) model.setAttribute('poster', poster); else model.removeAttribute('poster');
      if (work.iosSrc) model.setAttribute('ios-src', work.iosSrc); else model.removeAttribute('ios-src');
      model.setAttribute('camera-orbit', '30deg 70deg auto');
      modes.forEach((b) => { b.hidden = !work.models[b.dataset.mode]; });
      $('.modes').hidden = modes.filter((b) => !b.hidden).length < 2;
      hint.textContent = 'Drag to rotate · Scroll or pinch to zoom';
      setMode('textured', false); // model baru diunduh di sini, bukan saat halaman dibuka
    } else {
      // Foto ukuran penuh juga baru diunduh saat panel dibuka
      thumbs.replaceChildren(...work.images.map((im, n) => {
        const b = el('button');
        b.type = 'button';
        b.setAttribute('aria-label', `Render ${n + 1}`);
        const t = new Image(); t.src = im.src; t.alt = ''; t.loading = 'lazy';
        b.append(t);
        b.addEventListener('click', () => showShot(n));
        return b;
      }));
      const many = work.images.length > 1;
      thumbs.hidden = gPrev.hidden = gNext.hidden = !many;
      showShot(0);
    }
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
  };

  gPrev.addEventListener('click', () => showShot(index - 1));
  gNext.addEventListener('click', () => showShot(index + 1));
  dialog.addEventListener('keydown', (e) => {
    if (!current || current.models || current.images.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); showShot(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); showShot(index + 1); }
  });
  modes.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode, true)));
  $('#modal-close').addEventListener('click', () => dialog.close());
  $('#modal-cta').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    model.removeAttribute('src');
    shot.removeAttribute('src');
    current = null;
    document.documentElement.style.overflow = '';
  });
  return { open };
})();

/* ---------- Selected Works ---------- */
(() => {
  const scroller = $('#works-scroller'), filters = $('#filters'), count = $('#works-count');
  const prev = $('#works-prev'), next = $('#works-next');

  const cards = WORKS.map((work) => {
    const card = el('button', 'work');
    card.type = 'button';
    card.setAttribute('aria-label', `${work.title}, ${work.category}. ${work.models ? 'Open 3D view' : 'View renders'}`);
    const media = el('div', 'work__media');
    const cover = work.images && work.images[0];
    if (cover) {
      const img = new Image();
      img.src = cover.src; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.draggable = false;
      if (cover.contain) img.className = 'is-contain';
      media.append(img);
    }
    media.append(el('span', 'work__open', work.models ? 'Open in 3D' : `View ${work.images.length} renders`));
    const row = el('div', 'work__row');
    row.append(el('span', 'work__title', work.title), el('span', 'label', work.category));
    card.append(media, row, el('div', 'work__client', work.client ? 'Created for ' + work.client : ''));

    // Hover: render diam berganti jadi preview turntable (kalau videonya ada)
    if (work.video) {
      let video = null;
      card.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || reducedMotion) return;
        if (!video) {
          video = document.createElement('video');
          Object.assign(video, { src: work.video, muted: true, loop: true, playsInline: true, preload: 'auto' });
          media.insertBefore(video, media.lastChild);
        }
        video.play().then(() => card.classList.add('is-playing')).catch(() => {});
      });
      card.addEventListener('pointerleave', () => {
        if (!video) return;
        card.classList.remove('is-playing');
        video.pause();
        video.currentTime = 0;
      });
    }
    card.addEventListener('click', () => Detail.open(work));
    scroller.append(card);
    return { card, work };
  });

  const updateArrows = () => {
    const max = scroller.scrollWidth - scroller.clientWidth - 2;
    prev.disabled = scroller.scrollLeft <= 2;
    next.disabled = scroller.scrollLeft >= max;
  };

  const applyFilter = (cat) => {
    let shown = 0;
    for (const { card, work } of cards) {
      const on = cat === 'All' || work.category === cat;
      card.hidden = !on;
      if (on) shown++;
    }
    $$('button', filters).forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === cat));
    count.textContent = `${String(shown).padStart(2, '0')} works / drag sideways`;
    scroller.scrollTo({ left: 0, behavior: 'auto' });
    updateArrows();
  };

  for (const cat of ['All', ...new Set(WORKS.map((w) => w.category))]) {
    const b = el('button', '', cat);
    b.type = 'button';
    b.dataset.cat = cat;
    b.addEventListener('click', () => applyFilter(cat));
    filters.append(b);
  }

  const step = (dir) => {
    const first = cards.find((c) => !c.card.hidden);
    const w = first ? first.card.getBoundingClientRect().width + 20 : 360;
    scroller.scrollBy({ left: dir * w, behavior: reducedMotion ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  scroller.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });
  scroller.addEventListener('scroll', updateArrows, { passive: true });
  addEventListener('resize', updateArrows);

  // Geser dengan drag mouse (sentuhan sudah bisa menggeser secara bawaan)
  let drag = null;
  scroller.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, left: scroller.scrollLeft, moved: false, id: e.pointerId };
  });
  scroller.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      scroller.classList.add('is-dragging');
      scroller.setPointerCapture(drag.id); // klik setelah drag tidak membuka kartu
    }
    if (drag.moved) scroller.scrollLeft = drag.left - dx;
  });
  const endDrag = () => { if (drag) { scroller.classList.remove('is-dragging'); drag = null; } };
  scroller.addEventListener('pointerup', endDrag);
  scroller.addEventListener('pointercancel', endDrag);

  applyFilter('All');
})();

/* ---------- Contact: salin username Discord ---------- */
(() => {
  const btn = $('#discord');
  let timer;
  btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (_) {
      const ta = el('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.append(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (_) {}
      ta.remove();
    }
    btn.textContent = ok ? 'Copied' : 'Copy failed';
    btn.classList.toggle('is-copied', ok);
    clearTimeout(timer);
    timer = setTimeout(() => { btn.textContent = text; btn.classList.remove('is-copied'); }, 1600);
  });
})();
