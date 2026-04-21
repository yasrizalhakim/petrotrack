const express = require("express");
const router = express.Router();
const { login, register, getMe } = require("../controllers/auth.controller");
const { authenticate } = require("../middleware/auth.middleware");

// POST /api/auth/register
router.post("/register", register);

// POST /api/auth/login
router.post("/login", login);

// GET /api/auth/me  (protected)
router.get("/me", authenticate, getMe);

module.exports = router;
