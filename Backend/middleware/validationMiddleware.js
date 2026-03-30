import { body, validationResult } from "express-validator";

export const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Valid email required")
    .normalizeEmail(),

  body("password")
    .trim()
    .isLength({ min: 6 })
    .withMessage("Minimum 6 characters")
    .matches(/[0-9]/)
    .withMessage("Must contain a number")
    .matches(/[!@#$%^&*]/)
    .withMessage("Must contain a symbol"),

  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const formattedErrors = {};

      errors.array().forEach((err) => {
        formattedErrors[err.path] = err.msg;
      });

      return res.status(400).json({
        errors: formattedErrors,
      });
    }

    return next();
  },
];
