import { categories, validatePublication } from './validation.js';
import { setSelectOptions, syncSelect } from './ui.js';

const form = document.getElementById('publication-form');
const editor = document.getElementById('publication-dialog');
const confirmation = document.getElementById('delete-dialog');
const formAlert = document.getElementById('form-alert');
const deleteAlert = document.getElementById('delete-alert');
const fields = ['title', 'author', 'category', 'year', 'abstract'];
let deleteId = null;
let submitted = false;

function setAlert(element, message = '') {
  element.textContent = message;
  element.hidden = !message;
}

function showValidation(errors) {
  for (const name of fields) {
    const message = errors[name] ?? '';
    form.elements[name].setAttribute('aria-invalid', String(Boolean(message)));
    setAlert(document.getElementById(name + '-error'), message);
  }
  document.getElementById('abstract-help').hidden = Boolean(errors.abstract);
  setAlert(formAlert, Object.keys(errors).length ? 'Please check the highlighted fields.' : '');
}

function values() {
  return Object.fromEntries(new FormData(form));
}

function setBusy(dialog, busy) {
  dialog.setAttribute('aria-busy', String(busy));
  for (const control of dialog.querySelectorAll('button, input, textarea, select')) control.disabled = busy;
}

async function submitDialog(dialog, alert, operation) {
  if (dialog.getAttribute('aria-busy') === 'true') return;
  setAlert(alert);
  setBusy(dialog, true);
  try {
    await operation();
    dialog.close();
  } catch (error) {
    setAlert(alert, error.message);
  } finally {
    setBusy(dialog, false);
  }
}

export function openEditor(record = null) {
  if (editor.open) return;
  form.reset();
  submitted = false;
  showValidation({});
  document.getElementById('form-title').textContent = record ? 'Edit publication' : 'New publication';
  document.getElementById('form-description').textContent = record
    ? 'Update the publication details below.' : 'Add a scientific publication to your catalog.';
  document.getElementById('save-publication').textContent = record ? 'Save changes' : 'Create publication';
  setSelectOptions(form.elements.category, categories, 'Select a category', record?.category);
  if (record) {
    for (const name of ['title', 'author', 'abstract']) form.elements[name].value = record[name];
    form.elements.year.value = String(record.year).padStart(4, '0');
  }
  editor.showModal();
  form.elements[record ? 'author' : 'title'].focus();
}

export function openDelete(record) {
  if (confirmation.open) return;
  deleteId = record._id;
  setAlert(deleteAlert);
  document.getElementById('delete-description').textContent = 'Remove “' + record.title + '” from your catalog? This action cannot be undone.';
  confirmation.showModal();
}

export function closeDialogs() {
  for (const dialog of [editor, confirmation]) {
    if (dialog.open) dialog.close();
  }
}

export function initDialogs({ onSave, onDelete, onEditorClose }) {
  editor.addEventListener('close', onEditorClose);
  confirmation.addEventListener('close', () => { deleteId = null; });
  for (const dialog of [editor, confirmation]) {
    dialog.addEventListener('cancel', (event) => {
      if (dialog.getAttribute('aria-busy') === 'true') event.preventDefault();
    });
    for (const close of dialog.querySelectorAll('[data-dismiss]')) {
      close.addEventListener('click', () => dialog.close());
    }
  }

  function updateValidation(event) {
    if (event.target === form.elements.category) syncSelect(event.target);
    if (submitted) showValidation(validatePublication(values()).errors);
  }
  form.addEventListener('input', updateValidation);
  form.addEventListener('change', updateValidation);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (editor.getAttribute('aria-busy') === 'true') return;
    const publication = values();
    const { errors } = validatePublication(publication);
    submitted = true;
    showValidation(errors);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      form.elements[firstInvalid].focus();
      return;
    }
    await submitDialog(editor, formAlert, () => onSave(publication));
  });
  document.getElementById('delete-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    await submitDialog(confirmation, deleteAlert, () => onDelete(deleteId));
  });
}
