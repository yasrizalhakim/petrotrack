const { Op: _Op } = require("sequelize");
const { WorkOrder, User, Comment } = require("../models");

const VALID_STATUSES = ["open", "in_progress", "on_hold", "completed", "cancelled"];

const baseInclude = [
  { model: User, as: "assignedTo", attributes: ["id", "name", "email"] },
  { model: User, as: "createdBy", attributes: ["id", "name", "email"] },
  {
    model: Comment,
    as: "comments",
    include: [{ model: User, as: "author", attributes: ["id", "name"] }],
    order: [["createdAt", "ASC"]],
  },
];

// GET /api/work-orders
const getAllWorkOrders = async (req, res) => {
  try {
    const { status, priority, assignedToId } = req.query;
    const where = {};

    if (req.user.role === "technician") where.assignedToId = req.user.id;
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignedToId && req.user.role !== "technician") where.assignedToId = assignedToId;

    const workOrders = await WorkOrder.findAll({
      where,
      include: baseInclude,
      order: [["createdAt", "DESC"]],
    });

    res.json({ workOrders, total: workOrders.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch work orders" });
  }
};

// GET /api/work-orders/:id
const getWorkOrderById = async (req, res) => {
  try {
    const wo = await WorkOrder.findByPk(req.params.id, { include: baseInclude });
    if (!wo) return res.status(404).json({ error: "Work order not found" });

    if (req.user.role === "technician" && wo.assignedToId !== req.user.id)
      return res.status(403).json({ error: "Access denied" });

    res.json({ workOrder: wo });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch work order" });
  }
};

// POST /api/work-orders
const createWorkOrder = async (req, res) => {
  try {
    const { title, description, priority, assignedToId, equipmentId, location, dueDate } = req.body;

    if (!title || !description)
      return res.status(400).json({ error: "Title and description are required" });

    const wo = await WorkOrder.create({
      title,
      description,
      priority: priority || "medium",
      assignedToId: assignedToId || null,
      equipmentId: equipmentId || null,
      location: location || null,
      dueDate: dueDate || null,
      createdById: req.user.id,
    });

    const result = await WorkOrder.findByPk(wo.id, { include: baseInclude });
    res.status(201).json({ workOrder: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create work order" });
  }
};

// PATCH /api/work-orders/:id/status
const updateWorkOrderStatus = async (req, res) => {
  try {
    const wo = await WorkOrder.findByPk(req.params.id);
    if (!wo) return res.status(404).json({ error: "Work order not found" });

    if (req.user.role === "technician" && wo.assignedToId !== req.user.id)
      return res.status(403).json({ error: "Access denied" });

    const { status, comment } = req.body;

    if (!VALID_STATUSES.includes(status))
      return res.status(400).json({ error: `Invalid status. Must be: ${VALID_STATUSES.join(", ")}` });

    await wo.update({ status });

    if (comment && comment.trim()) {
      await Comment.create({
        text: comment.trim(),
        workOrderId: wo.id,
        authorId: req.user.id,
      });
    }

    const result = await WorkOrder.findByPk(wo.id, { include: baseInclude });
    res.json({ workOrder: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update work order" });
  }
};

// DELETE /api/work-orders/:id
const deleteWorkOrder = async (req, res) => {
  try {
    const wo = await WorkOrder.findByPk(req.params.id);
    if (!wo) return res.status(404).json({ error: "Work order not found" });
    await wo.destroy();
    res.json({ message: "Work order deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete work order" });
  }
};

module.exports = {
  getAllWorkOrders,
  getWorkOrderById,
  createWorkOrder,
  updateWorkOrderStatus,
  deleteWorkOrder,
};
