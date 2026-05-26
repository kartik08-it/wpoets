/**
 * WPoets Portfolio Showcase
 * Handles: tab switching, slider, mobile accordion, admin CRUD
 */

const API_BASE = './api';          // adjust if served from a sub-path

/* ────────────────────────────────────────────────────────────
   State
──────────────────────────────────────────────────────────── */
let allCategories = [];
let slidesByCategory = {};         // { catId: [ slide, … ] }
let activeCategory  = null;
let activeSlideIdx  = 0;

/* ────────────────────────────────────────────────────────────
   Helpers
──────────────────────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

async function apiFetch(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

function showFlash(message, type = 'success') {
  const el = $('#flash-msg');
  if (!el) return;
  el.textContent = message;
  el.className = `flash flash-${type}`;
  el.style.display = 'block';
  clearTimeout(el._timer);
  el._timer = setTimeout(() => (el.style.display = 'none'), 3500);
}

/* ────────────────────────────────────────────────────────────
   Boot – fetch all data
──────────────────────────────────────────────────────────── */
async function boot() {
  try {
    // Load categories
    allCategories = await apiFetch('/categories.php');

    // Load all slides
    const slides = await apiFetch('/slides.php');
    slidesByCategory = {};
    for (const s of slides) {
      if (!slidesByCategory[s.category_id]) slidesByCategory[s.category_id] = [];
      slidesByCategory[s.category_id].push(s);
    }

    renderTabs();
    if (allCategories.length) switchCategory(allCategories[0].id);
    populateAdminData();

  } catch (e) {
    console.error(e);
    $('#showcase').innerHTML = `<div class="empty-state"><strong>Error loading data</strong><p>${e.message}</p></div>`;
  }
}

/* ────────────────────────────────────────────────────────────
   Desktop: Tabs (Column 1)
──────────────────────────────────────────────────────────── */
function renderTabs() {
  const container = $('#tab-list');
  if (!container) return;
  container.innerHTML = '';

  for (const cat of allCategories) {
    const btn = document.createElement('button');
    btn.className = 'tab-btn';
    btn.dataset.catId = cat.id;
    btn.textContent = cat.name;
    btn.addEventListener('click', () => switchCategory(cat.id));
    container.appendChild(btn);
  }
}

function switchCategory(catId) {
  activeCategory = catId;
  activeSlideIdx = 0;

  // Highlight active tab
  $$('.tab-btn').forEach(b => b.classList.toggle('active', +b.dataset.catId === catId));

  renderSlider(catId);
  renderMobileAccordion();          // rebuild mobile too
}

/* ────────────────────────────────────────────────────────────
   Desktop: Slider (Column 2) + Image (Column 3)
──────────────────────────────────────────────────────────── */
function renderSlider(catId) {
  const slides  = slidesByCategory[catId] || [];
  const track   = $('#slider-track');
  const dotsEl  = $('#slider-dots');
  const colImg  = $('#col-image-el');

  if (!track) return;

  track.innerHTML = '';
  if (dotsEl) dotsEl.innerHTML = '';

  if (!slides.length) {
    track.innerHTML = '<div class="slide-item empty-state"><p>No slides in this category.</p></div>';
    if (colImg) colImg.src = '';
    return;
  }

  // Build slides
  slides.forEach((s, i) => {
    const div = document.createElement('div');
    div.className = 'slide-item';
    div.innerHTML = `
      <span class="slide-item__index">${String(i + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}</span>
      <h3 class="slide-item__title">${escHtml(s.title)}</h3>
      <p class="slide-item__desc">${escHtml(s.description || '')}</p>
    `;
    track.appendChild(div);
  });

  // Build dots
  if (dotsEl) {
    slides.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goToSlide(i));
      dotsEl.appendChild(dot);
    });
  }

  goToSlide(0, false);
}

function goToSlide(idx, animate = true) {
  const catId   = activeCategory;
  const slides  = slidesByCategory[catId] || [];
  if (!slides.length) return;

  idx = Math.max(0, Math.min(idx, slides.length - 1));
  activeSlideIdx = idx;

  const track = $('#slider-track');
  if (track) {
    if (!animate) track.style.transition = 'none';
    track.style.transform = `translateX(-${idx * 100}%)`;
    if (!animate) requestAnimationFrame(() => (track.style.transition = ''));
  }

  // Update dots
  $$('.dot').forEach((d, i) => d.classList.toggle('active', i === idx));

  // Update Column 3 image with fade
  const colImg = $('#col-image-el');
  if (colImg && slides[idx]) {
    colImg.classList.add('fade-out');
    setTimeout(() => {
      colImg.src = slides[idx].image_url;
      colImg.alt = slides[idx].title;
      colImg.classList.remove('fade-out');
    }, 200);
  }
}

function prevSlide() {
  const slides = slidesByCategory[activeCategory] || [];
  goToSlide(activeSlideIdx > 0 ? activeSlideIdx - 1 : slides.length - 1);
}

function nextSlide() {
  const slides = slidesByCategory[activeCategory] || [];
  goToSlide(activeSlideIdx < slides.length - 1 ? activeSlideIdx + 1 : 0);
}

/* ────────────────────────────────────────────────────────────
   Mobile: Accordion (Column 1) + image-bg slides
──────────────────────────────────────────────────────────── */
function renderMobileAccordion() {
  const container = $('#accordion-list');
  if (!container) return;
  container.innerHTML = '';

  for (const cat of allCategories) {
    const slides = slidesByCategory[cat.id] || [];
    let mobileSlideIdx = 0;

    const wrap = document.createElement('div');
    wrap.className = 'accordion-item';

    const btn = document.createElement('button');
    btn.className = 'tab-btn' + (cat.id === activeCategory ? ' active' : '');
    btn.textContent = cat.name;

    const body = document.createElement('div');
    body.className = 'accordion-body' + (cat.id === activeCategory ? ' open' : '');

    // Build mobile slides
    const buildMobileSlide = (idx) => {
      const s = slides[idx];
      if (!s) return '';
      return `
        <div class="mobile-slide">
          <img class="mobile-slide__bg" src="${escHtml(s.image_url)}" alt="${escHtml(s.title)}" loading="lazy">
          <div class="mobile-slide__overlay">
            <div class="mobile-slide__title">${escHtml(s.title)}</div>
            <div class="mobile-slide__desc">${escHtml(s.description || '')}</div>
          </div>
        </div>
        <div class="mobile-controls">
          <button class="slider-btn m-prev" aria-label="Previous">&#8592;</button>
          <div class="slider-dots mobile-dots"></div>
          <button class="slider-btn m-next" aria-label="Next">&#8594;</button>
        </div>
      `;
    };

    if (slides.length) {
      body.innerHTML = buildMobileSlide(0);
      // Dots
      const dotsEl = body.querySelector('.mobile-dots');
      slides.forEach((_, i) => {
        const dot = document.createElement('span');
        dot.className = 'dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => {
          mobileSlideIdx = i;
          updateMobileSlide(body, slides, mobileSlideIdx);
        });
        dotsEl.appendChild(dot);
      });

      body.querySelector('.m-prev').addEventListener('click', () => {
        mobileSlideIdx = mobileSlideIdx > 0 ? mobileSlideIdx - 1 : slides.length - 1;
        updateMobileSlide(body, slides, mobileSlideIdx);
      });
      body.querySelector('.m-next').addEventListener('click', () => {
        mobileSlideIdx = mobileSlideIdx < slides.length - 1 ? mobileSlideIdx + 1 : 0;
        updateMobileSlide(body, slides, mobileSlideIdx);
      });
    } else {
      body.innerHTML = '<div class="empty-state" style="padding:24px"><p>No slides.</p></div>';
    }

    btn.addEventListener('click', () => {
      const isOpen = body.classList.contains('open');
      $$('.accordion-body').forEach(b => b.classList.remove('open'));
      $$('.tab-btn', container).forEach(b => b.classList.remove('active'));
      if (!isOpen) {
        body.classList.add('open');
        btn.classList.add('active');
      }
    });

    wrap.appendChild(btn);
    wrap.appendChild(body);
    container.appendChild(wrap);
  }
}

function updateMobileSlide(body, slides, idx) {
  const s = slides[idx];
  body.querySelector('.mobile-slide__bg').src  = s.image_url;
  body.querySelector('.mobile-slide__bg').alt  = s.title;
  body.querySelector('.mobile-slide__title').textContent = s.title;
  body.querySelector('.mobile-slide__desc').textContent  = s.description || '';
  body.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === idx));
}

/* ────────────────────────────────────────────────────────────
   Admin panel – toggle
──────────────────────────────────────────────────────────── */
function initAdminToggle() {
  const toggleBtn = $('#toggle-admin');
  const panel     = $('#admin-panel');
  if (!toggleBtn || !panel) return;

  toggleBtn.addEventListener('click', () => {
    const open = panel.style.display === 'block';
    panel.style.display = open ? 'none' : 'block';
    toggleBtn.textContent = open ? '⚙ Manage Content' : '✕ Close Admin';
  });

  // Admin sub-tabs
  $$('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.admin-tab').forEach(t => t.classList.remove('active'));
      $$('.admin-tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      $('#' + tab.dataset.target).classList.add('active');
    });
  });
}

/* ────────────────────────────────────────────────────────────
   Admin – Categories CRUD
──────────────────────────────────────────────────────────── */
function populateAdminData() {
  renderCategoryTable();
  renderSlideTable();
  populateCategorySelect();
}

function renderCategoryTable() {
  const tbody = $('#cat-tbody');
  if (!tbody) return;
  tbody.innerHTML = allCategories.length
    ? allCategories.map(c => `
        <tr>
          <td>${c.id}</td>
          <td>${escHtml(c.name)}</td>
          <td>${c.sort_order}</td>
          <td class="actions">
            <button class="btn btn-outline" style="padding:4px 10px;font-size:12px" onclick="editCategory(${c.id})">Edit</button>
            <button class="btn btn-danger"  style="padding:4px 10px;font-size:12px" onclick="deleteCategory(${c.id})">Delete</button>
          </td>
        </tr>`)
      .join('')
    : '<tr><td colspan="4" style="color:var(--text-muted);padding:16px">No categories yet.</td></tr>';
}

function renderSlideTable() {
  const tbody = $('#slide-tbody');
  if (!tbody) return;
  const slides = Object.values(slidesByCategory).flat();
  tbody.innerHTML = slides.length
    ? slides.map(s => `
        <tr>
          <td>${s.id}</td>
          <td><img src="${escHtml(s.image_url)}" alt="${escHtml(s.title)}"></td>
          <td>${escHtml(s.title)}</td>
          <td>${escHtml(s.category_name || '')}</td>
          <td class="actions">
            <button class="btn btn-outline" style="padding:4px 10px;font-size:12px" onclick="editSlide(${s.id})">Edit</button>
            <button class="btn btn-danger"  style="padding:4px 10px;font-size:12px" onclick="deleteSlide(${s.id})">Delete</button>
          </td>
        </tr>`)
      .join('')
    : '<tr><td colspan="5" style="color:var(--text-muted);padding:16px">No slides yet.</td></tr>';
}

function populateCategorySelect() {
  const sel = $('#slide-category');
  if (!sel) return;
  sel.innerHTML = allCategories.map(c => `<option value="${c.id}">${escHtml(c.name)}</option>`).join('');
}

// Category form submit
document.addEventListener('DOMContentLoaded', () => {

  // ── Category form ────────────────────────────────────────
  $('#cat-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id   = $('#cat-id').value;
    const name = $('#cat-name').value.trim();
    const order = $('#cat-order').value;
    if (!name) return showFlash('Name is required', 'error');
    try {
      if (id) {
        await apiFetch(`/categories.php?id=${id}`, { method: 'PUT', body: JSON.stringify({ name, sort_order: order }) });
        showFlash('Category updated');
      } else {
        const created = await apiFetch('/categories.php', { method: 'POST', body: JSON.stringify({ name, sort_order: order }) });
        allCategories.push(created);
        showFlash('Category created');
      }
      await refreshData();
      resetCatForm();
    } catch (err) { showFlash(err.message, 'error'); }
  });

  $('#cat-reset')?.addEventListener('click', resetCatForm);

  // ── Slide form ────────────────────────────────────────────
  $('#slide-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id       = $('#slide-id').value;
    const payload  = {
      category_id:   $('#slide-category').value,
      title:         $('#slide-title').value.trim(),
      description:   $('#slide-desc').value.trim(),
      image_url:     $('#slide-image').value.trim(),
      thumbnail_url: $('#slide-thumb').value.trim(),
      sort_order:    $('#slide-order').value,
    };
    if (!payload.title || !payload.image_url) return showFlash('Title and Image URL are required', 'error');
    try {
      if (id) {
        await apiFetch(`/slides.php?id=${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        showFlash('Slide updated');
      } else {
        await apiFetch('/slides.php', { method: 'POST', body: JSON.stringify(payload) });
        showFlash('Slide created');
      }
      await refreshData();
      resetSlideForm();
    } catch (err) { showFlash(err.message, 'error'); }
  });

  $('#slide-reset')?.addEventListener('click', resetSlideForm);

  // Slider controls
  $('#btn-prev')?.addEventListener('click', prevSlide);
  $('#btn-next')?.addEventListener('click', nextSlide);

  initAdminToggle();
  boot();
});

async function refreshData() {
  allCategories = await apiFetch('/categories.php');
  const slides = await apiFetch('/slides.php');
  slidesByCategory = {};
  for (const s of slides) {
    if (!slidesByCategory[s.category_id]) slidesByCategory[s.category_id] = [];
    slidesByCategory[s.category_id].push(s);
  }
  renderTabs();
  if (activeCategory) switchCategory(activeCategory);
  else if (allCategories.length) switchCategory(allCategories[0].id);
  populateAdminData();
}

function resetCatForm() {
  $('#cat-id').value   = '';
  $('#cat-name').value = '';
  $('#cat-order').value = '0';
  $('#cat-submit').textContent = 'Add Category';
}

function resetSlideForm() {
  $$('#slide-form input, #slide-form textarea, #slide-form select').forEach(el => el.value = '');
  $('#slide-id').value = '';
  $('#slide-submit').textContent = 'Add Slide';
}

// Expose to inline onclick
window.editCategory = function(id) {
  const cat = allCategories.find(c => c.id === id);
  if (!cat) return;
  $('#cat-id').value    = cat.id;
  $('#cat-name').value  = cat.name;
  $('#cat-order').value = cat.sort_order;
  $('#cat-submit').textContent = 'Update Category';
  // Switch to category tab in admin
  $$('.admin-tab')[0]?.click();
};

window.deleteCategory = async function(id) {
  if (!confirm('Delete this category and all its slides?')) return;
  try {
    await apiFetch(`/categories.php?id=${id}`, { method: 'DELETE' });
    showFlash('Category deleted');
    await refreshData();
  } catch (err) { showFlash(err.message, 'error'); }
};

window.editSlide = function(id) {
  const s = Object.values(slidesByCategory).flat().find(x => x.id === id);
  if (!s) return;
  $('#slide-id').value       = s.id;
  $('#slide-category').value = s.category_id;
  $('#slide-title').value    = s.title;
  $('#slide-desc').value     = s.description  || '';
  $('#slide-image').value    = s.image_url;
  $('#slide-thumb').value    = s.thumbnail_url || '';
  $('#slide-order').value    = s.sort_order;
  $('#slide-submit').textContent = 'Update Slide';
  $$('.admin-tab')[1]?.click();
};

window.deleteSlide = async function(id) {
  if (!confirm('Delete this slide?')) return;
  try {
    await apiFetch(`/slides.php?id=${id}`, { method: 'DELETE' });
    showFlash('Slide deleted');
    await refreshData();
  } catch (err) { showFlash(err.message, 'error'); }
};

// Utility
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
