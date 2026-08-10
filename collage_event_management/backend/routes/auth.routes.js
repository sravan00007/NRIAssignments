const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { validateRegister, validateLogin } = require("../validations/auth.validation");

// Inject validation middleware before the controller
router.post("/register", validateRegister, authController.registerStudent);
router.post("/login", validateLogin, authController.loginStudent);

module.exports = router;
