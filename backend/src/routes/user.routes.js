const express = require("express");
const router = express.Router();
const { getAllUsers, getUserById, deactivateUser } = require("../controllers/user.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

router.use(authenticate);

router.get("/", authorize("admin", "supervisor"), getAllUsers);
router.get("/:id", authorize("admin"), getUserById);
router.patch("/:id/deactivate", authorize("admin"), deactivateUser);

module.exports = router;
