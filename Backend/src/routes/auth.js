const express = require("express");
const router = express.Router();
const { register, login } = require("../controller/auth");
const { registerValidation, loginValidation } = require("../validator/auth");
const { validationHander } = require("../middleware/validationHandler");


router.post("/register", registerValidation, validationHander, register);
router.post("/login", loginValidation, validationHander, login);




module.exports = router