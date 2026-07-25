const express = require("express");
const router = express.Router();
const { validationHander } = require("../middleware/validationHandler");
const { addExpenseValidation, updateExpenseValidation } = require("../validator/expense");
const { checkAuth } = require("../middleware/checkAuth");
const { addExpense, getAllExpense, getExpenseById, updateExpense, deleteExpense } = require("../controller/expense");

router.post("/", checkAuth, addExpenseValidation, validationHander, addExpense);
router.get("/", checkAuth, getAllExpense);
router.get("/:id", checkAuth, getExpenseById);
router.put("/:id", checkAuth, updateExpenseValidation, validationHander, updateExpense)
router.delete("/:id", checkAuth, deleteExpense);




module.exports = router