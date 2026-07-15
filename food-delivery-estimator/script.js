/* =============================================
   FOOD RUSH – App Logic (script.js)
   ============================================= */

// ─── DATA ────────────────────────────────────────────────────────────────────

const FOOD_ITEMS = [
  { id: 1,  name: 'Pizza',       emoji: '🍕', category: 'Italian',    prepTime: 18 },
  { id: 2,  name: 'Burger',      emoji: '🍔', category: 'Fast Food',  prepTime: 10 },
  { id: 3,  name: 'Biryani',     emoji: '🍛', category: 'Indian',     prepTime: 25 },
  { id: 4,  name: 'Sushi',       emoji: '🍱', category: 'Japanese',   prepTime: 15 },
  { id: 5,  name: 'Pasta',       emoji: '🍝', category: 'Italian',    prepTime: 14 },
  { id: 6,  name: 'Salad',       emoji: '🥗', category: 'Healthy',    prepTime:  8 },
  { id: 7,  name: 'Tacos',       emoji: '🌮', category: 'Mexican',    prepTime: 12 },
  { id: 8,  name: 'Noodles',     emoji: '🍜', category: 'Chinese',    prepTime: 13 },
  { id: 9,  name: 'Thali',       emoji: '🍽️', category: 'Indian',     prepTime: 22 },
  { id: 10, name: 'Sandwich',    emoji: '🥪', category: 'Fast Food',  prepTime:  7 },
  { id: 11, name: 'Ice Cream',   emoji: '🍦', category: 'Dessert',    prepTime:  5 },
  { id: 12, name: 'Coffee',      emoji: '☕',  category: 'Beverage',   prepTime:  4 },
  { id: 13, name: 'Dosa',        emoji: '🫓', category: 'Indian',     prepTime: 16 },
  { id: 14, name: 'Fried Rice',  emoji: '🍚', category: 'Chinese',    prepTime: 15 },
  { id: 15, name: 'Cake',        emoji: '🎂', category: 'Dessert',    prepTime: 10 },
];

const DELIVERY_APPS = [
  {
    id: 'zomato',
    name: 'Zomato',
    emoji: '🍅',
    color: '#E23744',
    bgColor: 'rgba(226,55,68,0.12)',
    baseSpeedKmMin: 0.55,   // km per minute (average rider speed adjusted)
    variance: 0.12,          // ±12% random variance
    rating: 4.4,
    deliveryFeeBase: 30,
    feePerKm: 8,
    tagLine: 'Hyper-local delivery',
  },
  {
    id: 'swiggy',
    name: 'Swiggy',
    emoji: '🧡',
    color: '#FC8019',
    bgColor: 'rgba(252,128,25,0.12)',
    baseSpeedKmMin: 0.52,
    variance: 0.1,
    rating: 4.3,
    deliveryFeeBase: 25,
    feePerKm: 9,
    tagLine: 'Fastest reach guaranteed',
  },
  {
    id: 'zepto',
    name: 'Zepto',
    emoji: '⚡',
    color: '#9B59B6',
    bgColor: 'rgba(155,89,182,0.12)',
    baseSpeedKmMin: 0.68,   // Zepto is known for speed
    variance: 0.08,
    rating: 4.5,
    deliveryFeeBase: 20,
    feePerKm: 6,
    tagLine: '10-minute delivery',
    ultraFast: true,
  },
  {
    id: 'blinkit',
    name: 'Blinkit',
    emoji: '💛',
    color: '#F9C52A',
    bgColor: 'rgba(249,197,42,0.1)',
    baseSpeedKmMin: 0.65,
    variance: 0.09,
    rating: 4.3,
    deliveryFeeBase: 15,
    feePerKm: 7,
    tagLine: 'Blink & it\'s there',
    ultraFast: true,
  },
  {
    id: 'dunzo',
    name: 'Dunzo',
    emoji: '📦',
    color: '#00C896',
    bgColor: 'rgba(0,200,150,0.1)',
    baseSpeedKmMin: 0.48,
    variance: 0.15,
    rating: 4.1,
    deliveryFeeBase: 35,
    feePerKm: 10,
    tagLine: 'Deliver anything, anywhere',
  },
];

// ─── TRAFFIC MULTIPLIERS ──────────────────────────────────────────────────────
const TRAFFIC = {
  low:    { label: 'Low Traffic',    multiplier: 1.0 },
  medium: { label: 'Medium Traffic', multiplier: 1.42 },
  high:   { label: 'High Traffic',   multiplier: 1.92 },
};

// ─── STATE ────────────────────────────────────────────────────────────────────
const state = {
  selectedFood:    null,
  location:        '',
  distance:        3.0,
  trafficLevel:    'low',
  sortBy:          'fastest',
  appSearchQuery:  '',
  results:         [],
  activeCategory:  'All',
  foodSearchQuery: '',
};

// ─── DOM REFS ─────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);

const panels = {
  food:     $('panel-food'),
  location: $('panel-location'),
  results:  $('panel-results'),
  summary:  $('panel-summary'),
};

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderCategoryFilters();
  renderFoodGrid();
  attachFoodSearch();
  attachLocationControls();
  attachResultControls();
});

// ─── CATEGORY FILTERS ─────────────────────────────────────────────────────────
function renderCategoryFilters() {
  const categories = ['All', ...new Set(FOOD_ITEMS.map(f => f.category))];
  const wrap = $('category-filters');
  wrap.innerHTML = '';
  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'cat-btn' + (cat === state.activeCategory ? ' active' : '');
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      state.activeCategory = cat;
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterFoodGrid();
    });
    wrap.appendChild(btn);
  });
}

// ─── FOOD GRID ────────────────────────────────────────────────────────────────
function renderFoodGrid() {
  const grid = $('food-grid');
  grid.innerHTML = '';
  FOOD_ITEMS.forEach(food => {
    const card = document.createElement('div');
    card.className = 'food-card';
    card.dataset.id = food.id;
    card.dataset.category = food.category;
    card.dataset.name = food.name.toLowerCase();
    card.innerHTML = `
      <span class="food-emoji">${food.emoji}</span>
      <div class="food-name">${food.name}</div>
      <div class="food-prep">~${food.prepTime} min prep</div>
      <div class="food-cat-tag">${food.category}</div>
    `;
    card.addEventListener('click', () => selectFood(food, card));
    grid.appendChild(card);
  });
}

function selectFood(food, card) {
  document.querySelectorAll('.food-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  state.selectedFood = food;
  $('btn-next-location').disabled = false;
}

function filterFoodGrid() {
  document.querySelectorAll('.food-card').forEach(card => {
    const matchCat = state.activeCategory === 'All' || card.dataset.category === state.activeCategory;
    const matchSearch = card.dataset.name.includes(state.foodSearchQuery.toLowerCase());
    card.classList.toggle('hidden-item', !(matchCat && matchSearch));
  });
}

function attachFoodSearch() {
  $('food-search').addEventListener('input', e => {
    state.foodSearchQuery = e.target.value;
    filterFoodGrid();
  });
}

// ─── STEP NAVIGATION ──────────────────────────────────────────────────────────
$('btn-next-location').addEventListener('click', () => {
  if (!state.selectedFood) return;
  goToStep(2);
});

$('btn-back-food').addEventListener('click', () => {
  goToStep(1);
});

$('btn-estimate').addEventListener('click', () => {
  const location = $('location-input').value.trim();
  if (!location) {
    $('location-input').focus();
    $('location-input').style.borderColor = '#ff4f6a';
    return;
  }
  state.location = location;
  $('location-input').style.borderColor = '';
  computeAndShowResults();
  goToStep(3);
});

$('btn-reset').addEventListener('click', () => {
  state.selectedFood = null;
  state.location = '';
  state.results = [];
  $('location-input').value = '';
  document.querySelectorAll('.food-card').forEach(c => c.classList.remove('selected'));
  $('btn-next-location').disabled = true;
  goToStep(1);
});

function goToStep(step) {
  Object.values(panels).forEach(p => p.classList.add('hidden'));
  const keys = ['food', 'location', 'results', 'summary'];
  panels[keys[step - 1]].classList.remove('hidden');
  updateStepIndicator(step);

  if (step === 2) {
    const food = state.selectedFood;
    $('selected-food-chip').innerHTML = `${food.emoji} <span>${food.name}</span> &nbsp;·&nbsp; ~${food.prepTime} min prep`;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateStepIndicator(activeStep) {
  for (let i = 1; i <= 4; i++) {
    const dot = $(`step-dot-${i}`);
    if (!dot) continue;
    dot.classList.remove('active', 'done');
    if (i < activeStep) dot.classList.add('done');
    else if (i === activeStep) dot.classList.add('active');
  }
  // Animate step lines
  document.querySelectorAll('.step-line').forEach((line, idx) => {
    line.classList.toggle('done', idx + 1 < activeStep);
  });
}

// ─── LOCATION STEP CONTROLS ───────────────────────────────────────────────────
function attachLocationControls() {
  // Slider
  const slider = $('distance-slider');
  const valLabel = $('distance-val');

  function updateSlider() {
    const min = parseFloat(slider.min), max = parseFloat(slider.max);
    const val = parseFloat(slider.value);
    state.distance = val;
    valLabel.textContent = val.toFixed(1) + ' km';
    const pct = ((val - min) / (max - min)) * 100;
    slider.style.setProperty('--pct', pct + '%');
  }
  slider.addEventListener('input', updateSlider);
  updateSlider();

  // Traffic buttons
  document.querySelectorAll('.traffic-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.traffic-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.trafficLevel = btn.dataset.level;
    });
  });
}

// ─── ESTIMATION ENGINE ────────────────────────────────────────────────────────
function estimateDeliveryTime(app, food) {
  const { distance, trafficLevel } = state;
  const traffic = TRAFFIC[trafficLevel].multiplier;

  // Transit time = distance / speed * traffic multiplier (in minutes)
  const transitRaw = (distance / app.baseSpeedKmMin) * traffic;

  // Add variance (±variance%)
  const varRange = transitRaw * app.variance;
  const variance = (Math.random() * 2 - 1) * varRange;

  const transit = Math.round(transitRaw + variance);
  const prep    = food.prepTime;

  // Zepto/Blinkit have shared rider model — faster dispatch
  const dispatch = app.ultraFast ? 1 : Math.floor(Math.random() * 3) + 2;

  const totalEta = prep + transit + dispatch;

  // Delivery fee calculation
  const fee = Math.round(app.deliveryFeeBase + distance * app.feePerKm);

  return { eta: totalEta, transit, prep, dispatch, fee };
}

function computeAndShowResults() {
  const food = state.selectedFood;
  state.results = DELIVERY_APPS.map(app => {
    const { eta, transit, prep, dispatch, fee } = estimateDeliveryTime(app, food);
    return { ...app, eta, transit, prep, dispatch, fee };
  });
  // Reset sort to default on each new estimation so stale sort order doesn't persist
  state.sortBy = 'fastest';
  state.appSearchQuery = '';
  $('sort-select').value = 'fastest';
  $('app-search').value = '';
  renderResults();
}

// ─── RESULTS RENDERING ────────────────────────────────────────────────────────
function renderResults() {
  const { sortBy, appSearchQuery, results, trafficLevel, distance, location } = state;
  const food = state.selectedFood;

  // Summary text
  $('results-summary-text').textContent =
    `${food.emoji} ${food.name} · 📍 ${location} · 📏 ${distance.toFixed(1)} km · 🚦 ${TRAFFIC[trafficLevel].label}`;

  // Always find true minimum ETA from the raw results (before sorting)
  const fastestEta = Math.min(...results.map(r => r.eta));

  // Sort a copy for display order
  let sorted = [...results];
  if (sortBy === 'fastest')      sorted.sort((a, b) => a.eta - b.eta);
  else if (sortBy === 'slowest') sorted.sort((a, b) => b.eta - a.eta);
  else if (sortBy === 'rating')  sorted.sort((a, b) => b.rating - a.rating);
  else if (sortBy === 'fee')     sorted.sort((a, b) => a.fee - b.fee);

  const container = $('app-cards');
  container.innerHTML = '';

  let anyVisible = false;

  sorted.forEach((app, idx) => {
    const matchSearch = app.name.toLowerCase().includes(appSearchQuery.toLowerCase());
    // Badge always tracks the true fastest ETA regardless of current sort
    const isFastest = app.eta === fastestEta;

    const card = document.createElement('div');
    card.className = 'app-card' + (isFastest ? ' fastest-card' : '') + (matchSearch ? '' : ' hidden-app');
    card.style.animationDelay = `${idx * 60}ms`;

    card.innerHTML = `
      <div class="app-logo-wrap" style="background:${app.bgColor}; color:${app.color}; font-size:1.8rem;">
        ${app.emoji}
      </div>
      <div class="app-info">
        <div class="app-name">
          <span style="color:${app.color}">${app.name}</span>
          ${isFastest ? '<span class="badge-fastest">⚡ Fastest</span>' : ''}
        </div>
        <div class="app-meta">
          <span>⭐ ${app.rating}</span>
          <span>💰 ₹${app.fee} fee</span>
          <span>🏍️ ${app.transit} min transit</span>
          <span>👨‍🍳 ${app.prep} min prep</span>
          <span>📤 ${app.dispatch} min dispatch</span>
        </div>
        <div style="font-size:0.75rem;color:var(--muted);margin-top:4px;font-style:italic">${app.tagLine}</div>
      </div>
      <div class="app-eta-block">
        <div class="eta-time">${app.eta}</div>
        <div class="eta-unit">min ETA</div>
      </div>
    `;

    if (isFastest) {
      card.style.cursor = 'pointer';
      card.title = 'Click to see order summary';
      card.addEventListener('click', () => {
        populateSummary(app);
        goToStep(4);
      });
    }

    container.appendChild(card);
    if (matchSearch) anyVisible = true;
  });

  // No results state
  if (!anyVisible) {
    container.innerHTML = `
      <div class="no-results">
        <span>🔍</span>
        No delivery apps match "<strong>${appSearchQuery}</strong>"
      </div>
    `;
  }
}

// ─── RESULTS CONTROLS ────────────────────────────────────────────────────────
function attachResultControls() {
  $('app-search').addEventListener('input', e => {
    state.appSearchQuery = e.target.value;
    renderResults();
  });

  $('sort-select').addEventListener('change', e => {
    state.sortBy = e.target.value;
    renderResults();
  });
}

// ─── ORDER SUMMARY ────────────────────────────────────────────────────────────
function populateSummary(app) {
  const food = state.selectedFood;
  const { location, distance, trafficLevel } = state;
  state.chosenAppId = app.id;

  // Hero
  $('summary-app-badge').style.background = app.bgColor;
  $('summary-app-badge').style.color = app.color;
  $('summary-app-badge').textContent = app.emoji;
  $('summary-app-name').textContent = app.name;
  $('summary-app-name').style.color = app.color;
  $('summary-tagline').textContent = app.tagLine;
  $('summary-eta-pill').textContent = `⚡ ${app.eta} min ETA`;

  // Order details
  $('sum-food-name').innerHTML  = `<span class="si-label">Item</span><span>${food.emoji} ${food.name}</span>`;
  $('sum-category').innerHTML   = `<span class="si-label">Category</span><span>${food.category}</span>`;
  $('sum-location').innerHTML   = `<span class="si-label">Location</span><span>📍 ${location}</span>`;
  $('sum-distance').innerHTML   = `<span class="si-label">Distance</span><span>📏 ${distance.toFixed(1)} km</span>`;
  $('sum-traffic').innerHTML    = `<span class="si-label">Traffic</span><span>🚦 ${TRAFFIC[trafficLevel].label}</span>`;

  // Timeline
  $('tl-prep').textContent     = `${app.prep} min`;
  $('tl-dispatch').textContent = `${app.dispatch} min`;
  $('tl-transit').textContent  = `${app.transit} min`;

  // Cost
  const total = app.fee + 5; // fee + platform charge
  $('cost-fee').textContent   = `₹${app.fee}`;
  $('cost-total').textContent = `₹${total}`;

  // Highlights
  $('hl-rating').innerHTML   = `<span class="hl-icon">⭐</span><span class="hl-text">User Rating</span><span class="hl-value">${app.rating} / 5</span>`;
  $('hl-speed').innerHTML    = `<span class="hl-icon">🏍️</span><span class="hl-text">Avg Rider Speed</span><span class="hl-value">${(app.baseSpeedKmMin * 60).toFixed(0)} km/h</span>`;
  $('hl-coverage').innerHTML = `<span class="hl-icon">${app.ultraFast ? '⚡' : '📦'}</span><span class="hl-text">Service Type</span><span class="hl-value">${app.ultraFast ? 'Ultra-Fast' : 'Standard'}</span>`;

  // CTA button
  $('btn-order-app-name').textContent = app.name;
}

const APP_URLS = {
  zomato:  'https://www.zomato.com',
  swiggy:  'https://www.swiggy.com',
  zepto:   'https://www.zeptonow.com',
  blinkit: 'https://blinkit.com',
  dunzo:   'https://www.dunzo.com',
};

$('btn-back-results').addEventListener('click', () => goToStep(3));
$('btn-place-order').addEventListener('click', () => {
  const url = APP_URLS[state.chosenAppId] || '#';
  window.open(url, '_blank', 'noopener,noreferrer');
});
