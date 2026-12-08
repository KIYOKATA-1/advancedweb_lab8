export class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);

    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let status = 500;
  let message = "Internal server error";

  if (err instanceof HttpError) {
    status = err.status;
    message = err.message;
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON request body";
  } else if (err.type === "entity.too.large") {
    status = 413;
    message = "Request body is too large";
  } else if (err.code === 11000) {
    status = 409;
    message = "Duplicate publication";
  } else if (
    [
      "MongoNetworkError",
      "MongoNetworkTimeoutError",
      "MongoServerSelectionError",
      "MongoOperationTimeoutError",
      "MongoNotConnectedError",
    ].includes(err.name)
  ) {
    status = 503;
    message = "Database is unavailable";
  }

  if (status >= 500) {
    console.error("Server error:", {
      name: err.name,
      code: err.code,
      method: req.method,
    });
  }

  const response = {
    success: false,
    message,
  };

  if (err instanceof HttpError && err.details) {
    response.errors = err.details;
  }

  return res.status(status).json(response);
};