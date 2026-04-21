const express = require("express");
const router = express.Router();
const {
  getAllWorkOrders,
  getWorkOrderById,
  createWorkOrder,
  updateWorkOrderStatus,
  deleteWorkOrder,
} = require("../controllers/workOrder.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

// All work order routes require authentication
router.use(authenticate);

// GET /api/work-orders
router.get("/", getAllWorkOrders);

// GET /api/work-orders/:id
router.get("/:id", getWorkOrderById);

// POST /api/work-orders  (supervisor and admin only)
router.post("/", authorize("supervisor", "admin"), createWorkOrder);

// PATCH /api/work-orders/:id/status
router.patch("/:id/status", updateWorkOrderStatus);

// DELETE /api/work-orders/:id  (admin only)
router.delete("/:id", authorize("admin"), deleteWorkOrder);

module.exports = router;
