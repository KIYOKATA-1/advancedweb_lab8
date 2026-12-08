import * as api from './modules/api.js';
import { state, setFilters, setPageSize, catalogHash, restoreCatalog } from './modules/state.js';
import { notify, renderCatalog, renderDetails, renderFilters, setCatalogLinks, showView, syncSelect } from './modules/ui.js';
import { closeDialogs, initDialogs, openDelete, openEditor } from './modules/form.js';

const mobile = matchMedia('(max-width: 767px)');
const search = document.getElementById('search');
let activeRequest;
let searchTimer;

function syncCatalogLocation() {
  const hash = catalogHash();
  setCatalogLinks(hash);
  if (state.currentView === 'catalog' && location.hash !== hash) {
    history.replaceState(history.state, '', hash);
  }
}

function beginRequest() {
  clearTimeout(searchTimer);
  activeRequest?.abort();
  activeRequest = new AbortController();
  state.isLoading = true;
  state.error = null;
  return activeRequest.signal;
}

async function loadCatalog({ focusPage = false } = {}) {
  const signal = beginRequest();
  renderCatalog(state);
  const params = { search: state.search, category: state.category, year: state.year, page: state.currentPage, limit: state.pageSize };
  const [list, metadata] = await Promise.allSettled([
    api.getPublications(params, { signal }), api.getPublicationMetadata({ signal })
  ]);
  if (signal.aborted) return;

  state.isLoading = false;
  if (metadata.status === 'fulfilled') {
    state.metadata = metadata.value.data;
    if (metadata.value.notice) notify(metadata.value.notice);
    renderFilters(state, state.metadata);
  }
  if (list.status === 'rejected' || metadata.status === 'rejected') {
    state.publications = [];
    state.error = list.status === 'rejected' ? list.reason : metadata.reason;
  } else {
    const { data, pagination } = list.value;
    state.publications = data;
    state.currentPage = pagination.page;
    state.totalPublications = pagination.total;
    state.totalPages = pagination.totalPages;
  }
  syncCatalogLocation();
  renderCatalog(state);
  if (focusPage) document.querySelector('#page-buttons [aria-current="page"]')?.focus({ preventScroll: true });
}

async function loadDetail(id, focusHeading) {
  const signal = beginRequest();
  state.selectedPublication = null;
  renderDetails(state);
  try {
    const { data } = await api.getPublicationById(id, { signal });
    if (signal.aborted) return;
    state.selectedPublication = data;
    document.title = data.title + ' · Publication Explorer';
  } catch (error) {
    if (signal.aborted) return;
    state.error = error;
  }
  state.isLoading = false;
  renderDetails(state);
  if (focusHeading) document.querySelector('#detail-content h1')?.focus({ preventScroll: true });
}

function currentDetailId() {
  const raw = location.hash.slice('#publication/'.length);
  try { return decodeURIComponent(raw); } catch { return raw; }
}

function route(focusHeading = true) {
  closeDialogs();
  document.title = 'Publication Explorer';
  if (location.hash.startsWith('#publication/')) {
    state.currentView = 'details';
    showView('details');
    setCatalogLinks(catalogHash());
    void loadDetail(currentDetailId(), focusHeading);
  } else {
    state.currentView = 'catalog';
    state.selectedPublication = null;
    restoreCatalog(location.hash);
    showView('catalog');
    renderFilters(state, state.metadata);
    syncCatalogLocation();
    if (focusHeading) document.getElementById('catalog-title').focus({ preventScroll: true });
    void loadCatalog();
  }
  window.scrollTo(0, 0);
}

function changeFilters(changes, debounce = false) {
  activeRequest?.abort();
  clearTimeout(searchTimer);
  setFilters(changes);
  syncCatalogLocation();
  if (debounce) searchTimer = setTimeout(loadCatalog, 400);
  else void loadCatalog();
}

function refreshView() {
  return state.currentView === 'details' ? loadDetail(currentDetailId(), false) : loadCatalog();
}

initDialogs({
  async onSave(values) {
    const id = state.editingPublicationId;
    if (id) await api.updatePublication(id, values);
    else await api.createPublication(values);
    if (!id) state.currentPage = 1;
    syncCatalogLocation();
    notify(id ? 'Publication updated.' : 'Publication created.');
    void refreshView();
  },
  async onDelete(id) {
    await api.deletePublication(id);
    notify('Publication deleted.');
    if (state.currentView === 'details' && currentDetailId() === id) location.replace(catalogHash());
    else void refreshView();
  },
  onEditorClose() { state.editingPublicationId = null; }
});

search.addEventListener('input', () => changeFilters({ search: search.value }, true));
document.getElementById('filters').addEventListener('submit', (event) => {
  event.preventDefault();
  void loadCatalog();
});
for (const name of ['category', 'year']) {
  const select = document.getElementById(name + '-filter');
  select.addEventListener('change', () => {
    syncSelect(select);
    changeFilters({ [name]: select.value });
  });
}

document.querySelector('main').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.page) {
    const page = Number(button.dataset.page);
    if (page !== state.currentPage) {
      state.currentPage = page;
      syncCatalogLocation();
      void loadCatalog({ focusPage: true });
    }
    return;
  }
  const action = button.dataset.action;
  if (action === 'create') {
    state.editingPublicationId = null;
    openEditor();
  } else if (action === 'edit' || action === 'delete') {
    const id = button.closest('[data-id]')?.dataset.id;
    const record = state.currentView === 'details' ? state.selectedPublication : state.publications.find((item) => item._id === id);
    if (!record) return;
    if (action === 'edit') {
      state.editingPublicationId = record._id;
      openEditor(record);
    } else openDelete(record);
  } else if (action === 'clear') {
    changeFilters({ search: '', category: '', year: '' });
    renderFilters(state, state.metadata);
    search.focus();
  } else if (action === 'retry') {
    void refreshView();
  } else if (action === 'catalog') {
    location.hash = catalogHash();
  }
});

mobile.addEventListener('change', () => {
  setPageSize(mobile.matches ? 3 : 6);
  syncCatalogLocation();
  if (state.currentView === 'catalog') void loadCatalog();
});
window.addEventListener('hashchange', () => route());
setPageSize(mobile.matches ? 3 : 6);
route(false);
