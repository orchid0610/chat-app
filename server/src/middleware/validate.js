import { validationResult } from "express-validator";
import { ApiError } from "../utils/ApiError.js";

export const validate = (rules) => {
  return async (req, res, next) => {
    for (let rule of rules) {
      await rule.run(req);
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const formatted = errors.array().map((e) => e.msg);
      return next(new ApiError(400, formatted.join(", ")));
    }

    next();
  };
};
