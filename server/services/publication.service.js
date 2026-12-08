import { ObjectId } from "mongodb";

import {
  CATEGORIES,
  getPublicationCollection,
  validatePublication,
} from "../models/publication.model.js";

import {
  HttpError,
} from "../middleware/error.middleware.js";

const parseId = (id) => {
  if (
    typeof id !== "string" ||
    !/^[a-fA-F0-9]{24}$/.test(id)
  ) {
    throw new HttpError(400, "Invalid publication ID");
  }

  return new ObjectId(id);
};

const escapeRegex = (value) => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

const getValidatedData = (data) => {
  const result = validatePublication(data);

  if (!result.isValid) {
    throw new HttpError(
      400,
      "Validation failed",
      result.errors
    );
  }

  return result.value;
};

const getQueryString = (value, name) => {
  if (value === undefined) {
    return "";
  }

  if (typeof value !== "string") {
    throw new HttpError(400, `Invalid ${name}`);
  }

  return value.trim();
};

const getPositiveInteger = (
  value,
  fallback,
  max
) => {
  if (value === undefined || value === "") {
    return fallback;
  }

  if (
    typeof value !== "string" ||
    !/^\d+$/.test(value)
  ) {
    throw new HttpError(
      400,
      "Invalid pagination parameters"
    );
  }

  const number = Number(value);

  if (
    !Number.isSafeInteger(number) ||
    number < 1 ||
    number > max
  ) {
    throw new HttpError(
      400,
      "Invalid pagination parameters"
    );
  }

  return number;
};

export const getPublications = async (query = {}) => {
  const collection = getPublicationCollection();

  const search = getQueryString(
    query.search,
    "search"
  );

  const category = getQueryString(
    query.category,
    "category"
  );

  const year = getQueryString(query.year, "year");

  const requestedPage = getPositiveInteger(
    query.page,
    1,
    1000000
  );

  const limit = getPositiveInteger(
    query.limit,
    6,
    100
  );

  const filter = {};

  if (search) {
    if (search.length > 200) {
      throw new HttpError(
        400,
        "Search query is too long"
      );
    }

    const regex = new RegExp(
      escapeRegex(search),
      "i"
    );

    filter.$or = [
      { title: regex },
      { author: regex },
    ];
  }

  if (category) {
    if (!CATEGORIES.includes(category)) {
      throw new HttpError(
        400,
        "Invalid category"
      );
    }

    filter.category = category;
  }

  if (year) {
    if (
      !/^\d{4}$/.test(year) ||
      Number(year) < 1000 ||
      Number(year) > new Date().getFullYear()
    ) {
      throw new HttpError(400, "Invalid year");
    }

    filter.year = Number(year);
  }

  const total = await collection.countDocuments(
    filter
  );

  const totalPages = Math.ceil(total / limit);

  const page = Math.min(
    requestedPage,
    Math.max(totalPages, 1)
  );

  const skip = (page - 1) * limit;

  const publications = await collection
    .find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();

  return {
    data: publications,

    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};

export const getPublicationById = async (id) => {
  const collection = getPublicationCollection();

  const publication = await collection.findOne({
    _id: parseId(id),
  });

  if (!publication) {
    throw new HttpError(
      404,
      "Publication not found"
    );
  }

  return publication;
};

export const createPublication = async (data) => {
  const collection = getPublicationCollection();

  const validatedData = getValidatedData(data);
  const now = new Date();

  const publication = {
    ...validatedData,
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(
    publication
  );

  return {
    ...publication,
    _id: result.insertedId,
  };
};

export const updatePublication = async (
  id,
  data
) => {
  const collection = getPublicationCollection();

  const objectId = parseId(id);
  const validatedData = getValidatedData(data);

  const publication =
    await collection.findOneAndUpdate(
      { _id: objectId },

      {
        $set: {
          ...validatedData,
          updatedAt: new Date(),
        },
      },

      {
        returnDocument: "after",
        includeResultMetadata: false,
      }
    );

  if (!publication) {
    throw new HttpError(
      404,
      "Publication not found"
    );
  }

  return publication;
};

export const deletePublication = async (id) => {
  const collection = getPublicationCollection();

  const result = await collection.deleteOne({
    _id: parseId(id),
  });

  if (result.deletedCount === 0) {
    throw new HttpError(
      404,
      "Publication not found"
    );
  }
};

export const getPublicationMetadata = async () => {
  const collection = getPublicationCollection();

  const years = await collection.distinct("year");

  return {
    categories: CATEGORIES,
    years: years
      .filter(Number.isInteger)
      .sort((a, b) => b - a),
  };
};