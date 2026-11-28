const DATA_URL = "data/anime.json";
const STORAGE = { list: "aih_watchlist_v1", history: "aih_history_v1" };
let animeItems = [];
let activeGenre = "All";
let activeView = "home";
let selectedAnime = null;
let toastTimer;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const safeRead = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const getList = () => safeRead(STORAGE.list, []);
const getHistory = () => safeRead(STORAGE.history, []);

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}
function setView(view) {
  activeView = view;
  $$(".view").forEach(el => el.classList.toggle("active-view", el.id === view + "-view"));
  $$(".nav-link").forEach(el => el.classList.toggle("active", el.dataset.view === view));
  if (view === "watchlist") renderWatchlist();
  if (view === "explore") renderExplore();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function isSaved(id) { return getList().includes(id); }
function toggleSaved(id) {
  const list = getList();
  const next = list.includes(id) ? list.filter(item => item !== id) : [...list, id];
  localStorage.setItem(STORAGE.list, JSON.stringify(next));
  updateListCount();
  renderAll();
  if (selectedAnime?.id === id) updateModalSaveButton();
  showToast(next.includes(id) ? "Added to your list ♡" : "Removed from your list");
}
function updateListCount() { $("#list-count").textContent = getList().length; }

function cardTemplate(item) {
  const saved = isSaved(item.id);
  return `<article class="anime-card" data-open="${escapeHTML(item.id)}" tabindex="0" aria-label="Open ${escapeHTML(item.title)}">
    <div class="poster" style="--poster:${item.gradient}">
      <span class="poster-badge">${escapeHTML(item.label || "DISCOVER")}</span>
      <span class="poster-symbol">${escapeHTML(item.symbol || "✦")}</span>
      <button class="save-button ${saved ? "saved" : ""}" data-save="${escapeHTML(item.id)}" aria-label="${saved ? "Remove from" : "Add to"} watchlist" title="${saved ? "Remove from My List" : "Add to My List"}">${saved ? "♥" : "♡"}</button>
      <div class="poster-title">${escapeHTML(item.shortTitle || item.title)}</div>
    </div>
    <div class="card-info"><div class="card-title">${escapeHTML(item.title)}</div><div class="card-meta"><span>${escapeHTML(item.year || "—")}</span><i class="meta-dot"></i><span>${escapeHTML(item.type || "Series")}</span><i class="meta-dot"></i><span class="source-tag">Source check</span></div></div>
  </article>`;
}
function attachCardEvents(root) {
  root.querySelectorAll("[data-open]").forEach(card => {
    card.addEventListener("click", event => {
      if (event.target.closest("[data-save]")) return;
      openDetails(card.dataset.open);
    });
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openDetails(card.dataset.open); }
    });
  });
  root.querySelectorAll("[data-save]").forEach(button => button.addEventListener("click", event => {
    event.stopPropagation();
    toggleSaved(button.dataset.save);
  }));
}
function renderGrid(root, items) {
  root.innerHTML = items.map(cardTemplate).join("");
  attachCardEvents(root);
}
function renderHome() {
  renderGrid($("#home-grid"), animeItems.slice(0, 8));
}
function filteredItems() {
  const query = $("#global-search").value.trim().toLowerCase();
  return animeItems.filter(item => {
    const matchesGenre = activeGenre === "All" || item.genres.includes(activeGenre);
    const haystack = [item.title, item.synopsis, ...(item.genres || [])].join(" ").toLowerCase();
    return matchesGenre && (!query || haystack.includes(query));
  });
}
function renderExplore() {
  const items = filteredItems();
  const sort = $("#sort-select").value;
  if (sort === "az") items.sort((a,b) => a.title.localeCompare(b.title));
  if (sort === "year") items.sort((a,b) => Number(b.year || 0) - Number(a.year || 0));
  renderGrid($("#explore-grid"), items);
  $("#result-count").textContent = `${items.length} title${items.length === 1 ? "" : "s"}`;
  $("#explore-empty").classList.toggle("hidden", items.length !== 0);
}
function renderWatchlist() {
  const ids = getList();
  const items = ids.map(id => animeItems.find(item => item.id === id)).filter(Boolean);
  renderGrid($("#watchlist-grid"), items);
  $("#watchlist-empty").classList.toggle("hidden", items.length !== 0);
}
function renderAll() { renderHome(); renderExplore(); renderWatchlist(); }

function openDetails(id) {
  const item = animeItems.find(entry => entry.id === id);
  if (!item) return;
  selectedAnime = item;
  const history = getHistory().filter(entry => entry.id !== id);
  history.unshift({ id, openedAt: Date.now() });
  localStorage.setItem(STORAGE.history, JSON.stringify(history.slice(0, 30)));
  $("#modal-art").style.setProperty("--poster", item.gradient);
  $("#modal-art-label").textContent = item.shortTitle || item.title;
  $("#modal-type").textContent = (item.type || "ANIME") + " · DISCOVERY";
  $("#modal-title").textContent = item.title;
  $("#modal-meta").innerHTML = [item.year, item.type, item.language || "Language varies"].filter(Boolean).map(escapeHTML).join('<span>·</span>');
  $("#modal-description").textContent = item.synopsis;
  $("#modal-tags").innerHTML = item.genres.map(genre => `<span>${escapeHTML(genre)}</span>`).join("");
  $("#modal-source-note").textContent = item.sourceNote || "Check the official publisher's channel or licensed platform for current regional availability and Hindi audio.";
  $("#modal-source-link").href = item.sourceSearchUrl;
  updateModalSaveButton();
  $("#detail-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}
function updateModalSaveButton() {
  if (!selectedAnime) return;
  const saved = isSaved(selectedAnime.id);
  $("#modal-save").textContent = saved ? "♥ Saved to My List" : "♡ Add to My List";
}
function closeDetails() {
  $("#detail-modal").classList.add("hidden");
  document.body.style.overflow = "";
  selectedAnime = null;
}
function surpriseMe() {
  if (!animeItems.length) return;
  const item = animeItems[Math.floor(Math.random() * animeItems.length)];
  openDetails(item.id);
}

function setGenre(genre) {
  activeGenre = genre;
  $$("#filter-chips [data-genre]").forEach(button => button.classList.toggle("active", button.dataset.genre === genre));
  $$("#genre-shortcuts [data-genre]").forEach(button => button.classList.toggle("selected", button.dataset.genre === genre));
  setView("explore");
  renderExplore();
}
function bindEvents() {
  $$(".nav-link").forEach(button => button.addEventListener("click", () => setView(button.dataset.view)));
  $$("[data-go]").forEach(button => button.addEventListener("click", () => setView(button.dataset.go)));
  $$("#genre-shortcuts [data-genre], #filter-chips [data-genre]").forEach(button => button.addEventListener("click", () => setGenre(button.dataset.genre)));
  $("#global-search").addEventListener("input", () => { if (activeView !== "explore") setView("explore"); renderExplore(); });
  $("#sort-select").addEventListener("change", renderExplore);
  $("#surprise-button").addEventListener("click", surpriseMe);
  $("#hero-random").addEventListener("click", surpriseMe);
  $("#modal-close").addEventListener("click", closeDetails);
  $("#detail-modal").addEventListener("click", event => { if (event.target.id === "detail-modal") closeDetails(); });
  $("#modal-save").addEventListener("click", () => selectedAnime && toggleSaved(selectedAnime.id));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeDetails();
    if (event.key === "/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) { event.preventDefault(); $("#global-search").focus(); }
  });
}

async function init() {
  $("#year").textContent = new Date().getFullYear();
  bindEvents();
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error("Could not load the local anime catalogue.");
    const data = await response.json();
    animeItems = Array.isArray(data) ? data : [];
    renderAll();
    updateListCount();
  } catch (error) {
    $("#home-grid").innerHTML = '<div class="empty-state"><h3>Catalogue could not load</h3><p>Check that data/anime.json is present in the repository.</p></div>';
    console.error(error);
  }
}
init();