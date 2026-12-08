import { demoPublications } from './mock-data.js';
import { categories, validatePublication } from './validation.js';

const storageKey = 'publication-explorer.publications.v1';
const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
let simulateError = localPreview && new URLSearchParams(location.search).get('mockError') === 'true';
let recoveryNotice = '';

async function delay(signal) {
  signal?.throwIfAborted();
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, 300);
    function onAbort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function save(records) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(records));
  } catch {
    throw new Error('Unable to save publications. Check browser storage permissions and available space.');
  }
}

function isRecord(record) {
  if (!record || !['_id', 'title', 'author', 'abstract'].every(
    (field) => typeof record[field] === 'string' && record[field].trim()
  )) return false;
  return categories.includes(record.category)
    && Number.isInteger(record.year) && record.year >= 0 && record.year <= new Date().getFullYear()
    && [record.createdAt, record.updatedAt].every((date) => typeof date === 'string' && Number.isFinite(Date.parse(date)));
}

function readRecords() {
  let stored;
  try {
    stored = localStorage.getItem(storageKey);
  } catch {
    throw new Error('Browser storage is unavailable. Allow site storage and try again.');
  }
  if (stored === null) {
    const initial = structuredClone(demoPublications);
    save(initial);
    return initial;
  }

  let parsed;
  try {
    parsed = JSON.parse(stored);
  } catch {
    parsed = null;
  }
  const seen = new Set();
  const valid = [];
  for (const record of Array.isArray(parsed) ? parsed : []) {
    if (isRecord(record) && !seen.has(record._id)) {
      seen.add(record._id);
      valid.push(record);
    }
  }
  if (Array.isArray(parsed) && valid.length === parsed.length) return valid;

  try {
    localStorage.setItem(storageKey + '.recovery.' + crypto.randomUUID(), stored);
  } catch {
    throw new Error('The saved catalog needs recovery. Free some browser storage and try again.');
  }
  save(valid);
  recoveryNotice = 'Damaged catalog data was backed up. All readable publications were kept.';
  return valid;
}

async function withRecords(operation, { signal } = {}) {
  await delay(signal);
  const run = () => {
    signal?.throwIfAborted();
    return operation(readRecords());
  };
  return navigator.locks ? navigator.locks.request(storageKey, { signal }, run) : run();
}

function findRecord(records, id) {
  const record = records.find((item) => item._id === id);
  if (!record) {
    const error = new Error('This publication is no longer in the catalog.');
    error.status = 404;
    throw error;
  }
  return record;
}

function checkedFields(values) {
  const { data, errors } = validatePublication(values);
  if (Object.keys(errors).length) throw new Error('Please check the highlighted fields.');
  return data;
}

function positiveInteger(value, fallback) {
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : fallback;
}

export async function getPublications(params = {}, options = {}) {
  return withRecords((records) => {
    if (simulateError) {
      simulateError = false;
      throw new Error('We couldn’t connect. Check your internet connection and try again.');
    }
    const keyword = String(params.search ?? '').trim().toLowerCase();
    const filtered = records.filter((record) =>
      (!keyword || record.title.toLowerCase().includes(keyword) || record.author.toLowerCase().includes(keyword))
      && (!params.category || record.category === params.category)
      && (params.year === '' || params.year == null || record.year === Number(params.year))
    );
    const total = filtered.length;
    const limit = positiveInteger(params.limit, 6);
    const totalPages = Math.ceil(total / limit);
    const page = Math.min(positiveInteger(params.page, 1), totalPages || 1);
    const start = (page - 1) * limit;
    return { data: filtered.slice(start, start + limit), pagination: { page, limit, total, totalPages } };
  }, options);
}

export async function getPublicationById(id, options) {
  return withRecords((records) => ({ data: findRecord(records, id) }), options);
}

export async function createPublication(values) {
  const data = checkedFields(values);
  return withRecords((records) => {
    const now = new Date().toISOString();
    const record = { _id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
    save([record, ...records]);
    return { data: record };
  });
}

export async function updatePublication(id, values) {
  const data = checkedFields(values);
  return withRecords((records) => {
    const record = findRecord(records, id);
    Object.assign(record, data, { updatedAt: new Date().toISOString() });
    save(records);
    return { data: record };
  });
}

export async function deletePublication(id) {
  return withRecords((records) => {
    findRecord(records, id);
    save(records.filter((record) => record._id !== id));
    return { data: { _id: id } };
  });
}

export async function getPublicationMetadata(options) {
  return withRecords((records) => {
    const years = [...new Set(records.map((record) => record.year))].sort((a, b) => b - a);
    const notice = recoveryNotice;
    recoveryNotice = '';
    return { data: { categories: [...categories], years, total: records.length }, notice };
  }, options);
}
