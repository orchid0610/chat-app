import { ApiResponse } from "../utils/ApiResponse.js";

export const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  console.error(` [${req.method}] ${req.path} → ${status}: ${message}`);

  res.status(status).json(
    ApiResponse.error(message, status, process.env.NODE_ENV === "development" ? err.stack : undefined)
  );
};
