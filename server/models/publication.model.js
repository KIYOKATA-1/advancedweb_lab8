import { getDB } from "../config/database.js";

export const CATEGORIES = [
  "Computer science",
  "Medicine",
  "Biology",
  "Environmental science",
  "Physics",
  "Engineering",
  "Mathematics",
  "Economics",
];

export const getPublicationCollection = () => {
  return getDB().collection("publications");
};

export const validatePublication = (data) => {
  const errors = {};

  const title =
    typeof data?.title === "string"
      ? data.title.trim()
      : "";

  const author =
    typeof data?.author === "string"
      ? data.author.trim()
      : "";

  const category =
    typeof data?.category === "string"
      ? data.category.trim()
      : "";

  const abstract =
    typeof data?.abstract === "string"
      ? data.abstract.trim()
      : "";

  const yearInput = String(data?.year ?? "");
  const year = Number(yearInput);
  const currentYear = new Date().getFullYear();

  if (!title) {
    errors.title = "Enter a title to continue.";
  } else if (title.length > 300) {
    errors.title = "Title is too long.";
  }

  if (!author) {
    errors.author = "Enter an author to continue.";
  } else if (author.length > 200) {
    errors.author = "Author name is too long.";
  }

  if (!CATEGORIES.includes(category)) {
    errors.category = "Select a valid category.";
  }

  if (
    !/^\d{4}$/.test(yearInput) ||
    year < 1000 ||
    year > currentYear
  ) {
    errors.year = "Enter a valid publication year.";
  }

  if (!abstract) {
    errors.abstract = "Enter an abstract to continue.";
  } else if (abstract.length > 10000) {
    errors.abstract = "Abstract is too long.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: {
      title,
      author,
      category,
      year,
      abstract,
    },
  };
};