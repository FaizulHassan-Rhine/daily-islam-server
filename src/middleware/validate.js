import { AppError } from "../utils/asyncHandler.js";

export function validate(schema, source = "body") {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const message = parsed.error.issues?.[0]?.message || "Invalid request.";
      return next(new AppError(message, 422, "VALIDATION_ERROR"));
    }
    req[source] = parsed.data;
    next();
  };
}
