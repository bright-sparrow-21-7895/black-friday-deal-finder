// Doorbreaker — the deal finder's one script.
// Loads the checked deals from deals.js, renders the grid, and wires up the
// search box, the category chips, the store / discount / verdict filters and
// the sort order. A deal opens at #/deal/<id> with its full price maths, its
// verdict evidence and any other store selling the same product. Everything
// runs from this file and deals.js: no network request is ever made.

import { DEALS, CHECKED_AT, SOURCES } from './deals.js';

const VERDICTS = {
  'true-low': { label: 'True low', rank: 4 },
  'strong': { label: 'Strong price', rank: 3 },
  'fair': { label: 'Fair', rank: 2 },
  'inflated': { label: 'Thin sale', rank: 1 },
};

const state = {
  query: '',
  category: 'All',
  store: 'All stores',
  minDiscount: 0,
  verdict: 'all',
  sort: 'score',
};

const grid = document.getElementById('dealGrid');
const resultCount = document.getElementById('resultCount');
const emptyNote = document.getElementById('emptyNote');
const listView = document.getElementById('listView');
const detailView = document.getElementById('detailView');

function money(n) {
  const v = Math.round(n * 100) / 100; // round first: 2699.99 - 1399.99 is 1300.0000000000002 in floats
  return '$' + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

function discountOf(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

// A single number a shopper can sort by: the verdict carries the most weight,
// then the depth of the cut, then the dollars saved.
function dealScore(deal) {
  return VERDICTS[deal.verdict].rank * 1000 + discountOf(deal) * 10 + Math.min(deal.usual - deal.sale, 999);
}

function categories() {
  return ['All', ...new Set(DEALS.map((d) => d.category))];
}

function stores() {
  return ['All stores', ...new Set(DEALS.map((d) => d.store))].sort();
}

function matches(deal) {
  if (state.category !== 'All' && deal.category !== state.category) return false;
  if (state.store !== 'All stores' && deal.store !== state.store) return false;
  if (discountOf(deal) < state.minDiscount) return false;
  if (state.verdict === 'true-low' && deal.verdict !== 'true-low') return false;
  if (state.verdict === 'strong' && VERDICTS[deal.verdict].rank < 3) return false;
  if (state.verdict === 'fair' && VERDICTS[deal.verdict].rank < 2) return false;
  if (state.query) {
    const hay = (deal.product + ' ' + deal.store + ' ' + deal.category + ' ' + deal.note).toLowerCase();
    if (!state.query.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function sortedDeals(list) {
  const by = {
    score: (a, b) => dealScore(b) - dealScore(a),
    discount: (a, b) => discountOf(b) - discountOf(a),
    savings: (a, b) => (b.usual - b.sale) - (a.usual - a.sale),
    'price-low': (a, b) => a.sale - b.sale,
    'price-high': (a, b) => b.sale - a.sale,
  }[state.sort];
  return [...list].sort(by);
}

function cardHtml(deal) {
  const off = discountOf(deal);
  return `<article class="deal-card" data-open="${deal.id}" tabindex="0" role="button" aria-label="${deal.product} at ${deal.store}">
    <div class="card-top"><span class="store-name">${deal.store}</span><span class="discount-pill">−${off}%</span></div>
    <h3>${deal.product}</h3>
    <p class="category-line">${deal.category}</p>
    <div class="price-line"><span class="sale-price">${money(deal.sale)}</span><span class="usual-price">${money(deal.usual)}</span></div>
    <p class="save-line">You save ${money(deal.usual - deal.sale)}</p>
    <p><span class="badge badge-${deal.verdict}">${VERDICTS[deal.verdict].label}</span></p>
    <p class="verdict-note">${deal.evidence}</p>
    <p class="checked-line">Checked ${deal.checked} · price read at ${deal.source}</p>
    <span class="card-link">See the deal →</span>
  </article>`;
}

function renderGrid() {
  const list = sortedDeals(DEALS.filter(matches));
  grid.innerHTML = list.map(cardHtml).join('');
  resultCount.textContent = list.length === DEALS.length
    ? `All ${DEALS.length} checked deals, best first.`
    : `${list.length} of ${DEALS.length} deals match.`;
  emptyNote.hidden = list.length > 0;
  grid.querySelectorAll('[data-open]').forEach((el) => {
    el.addEventListener('click', () => { location.hash = '#/deal/' + el.dataset.open; });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') location.hash = '#/deal/' + el.dataset.open; });
  });
}

function sameProductOthers(deal) {
  return DEALS.filter((d) => d.id !== deal.id && d.group && d.group === deal.group);
}

function renderDetail(deal) {
  const off = discountOf(deal);
  const others = sameProductOthers(deal);
  const compare = others.length ? `<div class="compare-box"><h3>Same product, other stores</h3><ul>${
    others.map((o) => `<li><a href="#/deal/${o.id}">${o.store}: ${money(o.sale)}</a> (usual ${money(o.usual)}, −${discountOf(o)}%) — ${VERDICTS[o.verdict].label.toLowerCase()}</li>`).join('')
  }</ul></div>` : '';
  detailView.innerHTML = `<span class="back-link" id="backLink">← All deals</span>
  <article class="detail-card">
    <div class="card-top"><span class="store-name">${deal.store}</span><span class="discount-pill">−${off}%</span></div>
    <h2>${deal.product}</h2>
    <p class="category-line">${deal.category}</p>
    <div class="detail-prices">
      <div><b>${money(deal.sale)}</b><span>Sale price</span></div>
      <div><b>${money(deal.usual)}</b><span>Usual price</span></div>
      <div><b>${money(deal.usual - deal.sale)}</b><span>You save</span></div>
      <div><b>${off}%</b><span>Off usual</span></div>
    </div>
    <p><span class="badge badge-${deal.verdict}">${VERDICTS[deal.verdict].label}</span></p>
    <p>${deal.evidence}</p>
    <p>${deal.note}</p>
    <p class="checked-line">Price checked ${deal.checked} · read at ${deal.source}${deal.condition ? ' · ' + deal.condition : ''}</p>
    <a class="store-button" href="${deal.url}" target="_blank" rel="noopener">See it at ${deal.store} →</a>
    ${compare}
  </article>`;
  document.getElementById('backLink').addEventListener('click', () => { location.hash = ''; });
}

function renderRoute() {
  const m = location.hash.match(/^#\/deal\/(.+)$/);
  const deal = m && DEALS.find((d) => d.id === m[1]);
  if (deal) {
    listView.hidden = true;
    detailView.hidden = false;
    renderDetail(deal);
    window.scrollTo(0, 0);
  } else {
    detailView.hidden = true;
    listView.hidden = false;
    renderGrid();
  }
}

function renderHeadStats() {
  const lows = DEALS.filter((d) => d.verdict === 'true-low').length;
  const best = Math.max(...DEALS.map(discountOf));
  document.getElementById('headStats').innerHTML =
    `<div class="stat"><b>${DEALS.length}</b><span>deals checked</span></div>` +
    `<div class="stat"><b>${lows}</b><span>true lows</span></div>` +
    `<div class="stat"><b>${best}%</b><span>deepest cut</span></div>` +
    `<div class="stat"><b>${CHECKED_AT}</b><span>prices read</span></div>`;
}

function renderCategoryChips() {
  const wrap = document.getElementById('categoryFilters');
  wrap.innerHTML = categories().map((c) =>
    `<button class="chip" data-cat="${c}" aria-pressed="${c === state.category}">${c}</button>`).join('');
  wrap.querySelectorAll('[data-cat]').forEach((el) => el.addEventListener('click', () => {
    state.category = el.dataset.cat;
    renderCategoryChips();
    renderGrid();
  }));
}

function initControls() {
  const storeSelect = document.getElementById('storeSelect');
  storeSelect.innerHTML = stores().map((s) => `<option>${s}</option>`).join('');
  document.getElementById('searchInput').addEventListener('input', (e) => { state.query = e.target.value; renderGrid(); });
  storeSelect.addEventListener('change', (e) => { state.store = e.target.value; renderGrid(); });
  document.getElementById('discountSelect').addEventListener('change', (e) => { state.minDiscount = Number(e.target.value); renderGrid(); });
  document.getElementById('verdictSelect').addEventListener('change', (e) => { state.verdict = e.target.value; renderGrid(); });
  document.getElementById('sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; renderGrid(); });
  window.addEventListener('hashchange', renderRoute);
}

renderHeadStats();
renderCategoryChips();
initControls();
renderRoute();
