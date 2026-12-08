export const categories = Object.freeze([
  'Computer science', 'Medicine', 'Biology', 'Environmental science',
  'Physics', 'Engineering', 'Mathematics', 'Economics'
]);

export function validatePublication(values) {
  const text = (name) => String(values[name] ?? '').trim();
  const year = text('year');
  const data = {
    title: text('title'), author: text('author'), category: text('category'),
    year: Number(year), abstract: text('abstract')
  };
  const errors = {};
  if (!data.title) errors.title = 'Enter a title to continue.';
  if (!data.author) errors.author = 'Enter an author to continue.';
  if (!categories.includes(data.category)) errors.category = 'Select a category.';
  if (!/^\d{4}$/.test(year)) {
    errors.year = 'Use a 4-digit year, e.g. 2024.';
  } else if (data.year > new Date().getFullYear()) {
    errors.year = 'Use the current year or an earlier year.';
  }
  if (!data.abstract) errors.abstract = 'Enter an abstract to continue.';
  return { data, errors };
}
