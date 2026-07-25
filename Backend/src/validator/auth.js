const { body } = require("express-validator");

const registerValidation = [
    body("userName")
        .trim()
        .notEmpty().
        withMessage('Username is required')
        .isLength({ min: 3, max: 15 })
        .withMessage('Username must be between 3 and 15 characters')
        .isAlphanumeric()
        .withMessage('Username must contain only letters and numbers'),

    body("email")
        .notEmpty()
        .withMessage("Email is required")
        .isString()
        .withMessage("Email must be in string")
        .isEmail()
        .withMessage("Please provide proper mail format"),

    body("password")
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 8, max: 100 })
        .withMessage('Username must be between 8 and 100 characters'),

    body("fullName")
        .optional()
        .isString()
        .withMessage("Full name is required in string format only"),




]

const loginValidation = [
    body("email")
        .notEmpty()
        .withMessage("Email is required")
        .isString()
        .withMessage("Email must be in string")
        .isEmail()
        .withMessage("Please provide proper mail format"),

    body("password")
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 8, max: 100 })
        .withMessage('Username must be between 8 and 100 characters'),
]

module.exports = { registerValidation, loginValidation }