import { categories } from './validation.js';

export const state = {
  publications: [],
  selectedPublication: null,
  search: '',
  category: '',
  year: '',
  currentPage: 1,
  pageSize: 6,
  totalPublications: 0,
  totalPages: 0,
  metadata: { categories, years: [], total: 0 },
  isLoading: false,
  error: null,
  currentView: 'catalog',
  editingPublicationId: null
};

export function setFilters(changes) {
  Object.assign(state, changes);
  state.currentPage = 1;
}

export function setPageSize(size) {
  const firstIndex = (state.currentPage - 1) * state.pageSize;
  state.pageSize = size;
  state.currentPage = Math.floor(firstIndex / size) + 1;
}

export function catalogHash() {
  const params = new URLSearchParams();
  for (const field of ['search', 'category', 'year']) {
    if (state[field]) params.set(field, state[field]);
  }
  if (state.currentPage > 1) params.set('page', state.currentPage);
  return params.size ? '#catalog?' + params : '#catalog';
}

export function restoreCatalog(hash) {
  const params = new URLSearchParams(hash.split('?')[1]);
  for (const field of ['search', 'category', 'year']) state[field] = params.get(field) ?? '';
  const page = Number(params.get('page'));
  state.currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
}
