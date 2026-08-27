import { env } from "../config/env.js";

export function notFound(_req, res) {
  res.status(404).json({
    success: false,
    error: { message: "Route not found.", code: "NOT_FOUND" },
  });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || err.statusCode || 500;
  const isProd = env.isProd;
  const message =
    status >= 500 && isProd
      ? "Something went wrong. Please try again."
      : err.message || "Unexpected error.";

  if (status >= 500) {
    console.error("[api]", err);
  }

  res.status(status).json({
    success: false,
    error: {
      message,
      code: err.code || (status >= 500 ? "INTERNAL" : "REQUEST_ERROR"),
    },
  });
}
