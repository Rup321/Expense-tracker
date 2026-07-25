const { body } = require("express-validator");

const addExpenseValidation = [
    body("title")
        .trim()
        .notEmpty().
        withMessage('title is required')
        .isLength({ min: 3, max: 15 })
        .withMessage('title must be between 3 and 15 characters'),

    body("description")
        .notEmpty()
        .withMessage("Expense date is required")
        .isString()
        .withMessage("Full name is required in string format only"),

    body("ExpenseDate")
        .notEmpty()
        .withMessage("Expense date is required")
        .isDate({ format: 'YYYY-MM-DD' })
        .withMessage('Date must be in YYYY-MM-DD format'),


    body("amount")
        .notEmpty().withMessage('Amount is required')
        .isFloat({ min: 0.01 }).withMessage('Amount must be at least 0.01')

]


const updateExpenseValidation = [
    body("title")
        .trim()
        .optional()
        .isLength({ min: 3, max: 15 })
        .withMessage('title must be between 3 and 15 characters'),

    body("description")
        .optional()
        .isString()
        .withMessage("Full name is required in string format only"),

    body("ExpenseDate")
        .optional()
        .isDate({ format: 'YYYY-MM-DD' })
        .withMessage('Date must be in YYYY-MM-DD format'),


    body("amount")
        .optional()
        .isFloat({ min: 0.01 }).withMessage('Amount must be at least 0.01')

]


module.exports = { addExpenseValidation, updateExpenseValidation }