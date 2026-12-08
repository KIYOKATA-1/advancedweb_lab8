const byId = (id) => document.getElementById(id);
const template = (id) => byId(id).content.firstElementChild.cloneNode(true);
const yearLabel = (year) => String(year).padStart(4, '0');
let feedbackTimer;

export function notify(message, isError = false) {
  clearTimeout(feedbackTimer);
  const feedback = byId('feedback');
  feedback.dataset.error = String(isError);
  feedback.textContent = message;
  feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 5000);
}

export function showView(view) {
  byId('catalog-view').hidden = view !== 'catalog';
  byId('details-view').hidden = view !== 'details';
}

export function setCatalogLinks(hash) {
  document.querySelectorAll('[data-catalog-link]').forEach((link) => { link.href = hash; });
}

export function syncSelect(select) {
  select.nextElementSibling.textContent = select.selectedOptions[0]?.textContent ?? '';
}

export function setSelectOptions(select, values, placeholder, selected = '') {
  const options = [new Option(placeholder, '')];
  for (const value of values) options.push(new Option(value, value));
  const active = String(selected);
  if (active && !values.includes(active)) options.push(new Option(active, active));
  select.replaceChildren(...options);
  select.value = active;
  syncSelect(select);
}

export function renderFilters(state, metadata) {
  byId('search').value = state.search;
  setSelectOptions(byId('category-filter'), metadata.categories, 'All categories', state.category);
  setSelectOptions(byId('year-filter'), metadata.years.map(yearLabel), 'All years', state.year);
}

function publicationCard(record) {
  const card = template('card-template');
  card.dataset.id = record._id;
  card.querySelector('.category-tag').textContent = record.category;
  card.querySelector('.card-year').textContent = yearLabel(record.year);
  card.querySelector('h3').textContent = record.title;
  card.querySelector('.card-author').textContent = record.author;
  const details = card.querySelector('.details-link');
  details.href = '#publication/' + encodeURIComponent(record._id);
  details.setAttribute('aria-label', 'View details for ' + record.title);
  return card;
}

function panel(kind, label, heading, description, action, buttonText) {
  const element = template('panel-template');
  element.dataset.kind = kind;
  element.querySelector('.panel-label').textContent = label;
  element.querySelector('h2').textContent = heading;
  element.querySelector('p').textContent = description;
  const button = element.querySelector('button');
  button.dataset.action = action;
  button.textContent = buttonText;
  return element;
}

function emptyPanel(state) {
  if (!state.metadata.total) {
    return panel('empty', 'EMPTY CATALOG', 'Your catalog is empty',
      'Add a scientific publication to start your catalog.', 'create', 'New publication');
  }
  const query = state.search.trim();
  const message = query
    ? 'No results for “' + query + '”. Try another keyword or clear your filters.'
    : 'No publications match these filters. Try another category or year.';
  return panel('empty', 'NO MATCHES', 'No publications found', message, 'clear', 'Clear search & filters');
}

function pageButton(text, page, options = {}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button';
  button.dataset.page = String(page);
  button.textContent = text;
  button.disabled = Boolean(options.disabled);
  if (options.current) button.setAttribute('aria-current', 'page');
  if (options.label) button.setAttribute('aria-label', options.label);
  return button;
}

function renderPagination(state) {
  const { currentPage, totalPages, totalPublications, pageSize } = state;
  const start = (currentPage - 1) * pageSize + 1;
  const end = start + state.publications.length - 1;
  const noun = totalPublications === 1 ? 'publication' : 'publications';
  byId('page-range').textContent = 'Showing ' + start + '–' + end + ' of ' + totalPublications + ' ' + noun;
  const buttons = [pageButton('Previous', currentPage - 1, { disabled: currentPage === 1 })];
  const firstPage = Math.max(1, Math.min(currentPage, totalPages - 1));
  for (let page = firstPage; page <= Math.min(firstPage + 1, totalPages); page++) {
    buttons.push(pageButton(String(page), page, { current: page === currentPage, label: 'Page ' + page + ' of ' + totalPages }));
  }
  buttons.push(pageButton('Next', currentPage + 1, { disabled: currentPage === totalPages }));
  byId('page-buttons').replaceChildren(...buttons);
}

export function renderCatalog(state) {
  const results = byId('results');
  const count = byId('results-count');
  const ready = !state.isLoading && !state.error;
  byId('disciplines').hidden = !ready;
  byId('disciplines').textContent = state.category || 'Across all disciplines';
  byId('pagination').hidden = !ready || !state.publications.length;
  results.setAttribute('aria-busy', String(state.isLoading));
  results.classList.toggle('publication-grid', state.isLoading || (ready && state.publications.length > 0));
  if (state.isLoading) {
    count.textContent = 'Loading publications...';
    const length = state.pageSize === 3 ? 2 : state.pageSize;
    results.replaceChildren(...Array.from({ length }, () => template('skeleton-template')));
  } else if (state.error) {
    count.textContent = 'Publications';
    results.replaceChildren(panel('error', 'CONNECTION ERROR', 'Unable to load publications', state.error.message, 'retry', 'Try again'));
  } else {
    count.textContent = state.totalPublications + (state.totalPublications === 1 ? ' publication' : ' publications');
    if (state.publications.length) {
      results.replaceChildren(...state.publications.map(publicationCard));
      renderPagination(state);
    } else {
      results.replaceChildren(emptyPanel(state));
    }
  }
}

export function renderDetails(state) {
  const content = byId('detail-content');
  content.setAttribute('aria-busy', String(state.isLoading));
  if (state.isLoading) {
    content.textContent = 'Loading publication...';
    return;
  }
  if (state.error) {
    const missing = state.error.status === 404;
    content.replaceChildren(panel(missing ? 'empty' : 'error', missing ? 'NOT FOUND' : 'CONNECTION ERROR',
      missing ? 'Publication not found' : 'Unable to load publication', state.error.message,
      missing ? 'catalog' : 'retry', missing ? 'Back to catalog' : 'Try again'));
    return;
  }
  const record = state.selectedPublication;
  const card = template('detail-template');
  card.dataset.id = record._id;
  card.querySelector('.detail-category').textContent = record.category;
  card.querySelector('.detail-year').textContent = yearLabel(record.year);
  card.querySelector('h1').textContent = record.title;
  for (const field of card.querySelectorAll('[data-field]')) {
    const name = field.dataset.field;
    field.textContent = name === 'year' ? yearLabel(record.year) : record[name];
  }
  const abstract = card.querySelector('.abstract-text');
  for (const paragraph of record.abstract.split(/\n\s*\n/)) {
    const p = document.createElement('p');
    p.textContent = paragraph;
    abstract.append(p);
  }
  content.replaceChildren(card);
}
