const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const WorkOrder = sequelize.define(
  "WorkOrder",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    woNumber: {
      type: DataTypes.STRING(20),
      unique: true,
      // Auto-generated before create — see hook below
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: { notEmpty: true },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(
        "open",
        "in_progress",
        "on_hold",
        "completed",
        "cancelled"
      ),
      defaultValue: "open",
    },
    priority: {
      type: DataTypes.ENUM("low", "medium", "high", "critical"),
      defaultValue: "medium",
    },
    location: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    equipmentId: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    // Foreign keys defined here as plain UUIDs;
    // associations set up in index.js
    assignedToId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    createdById: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    tableName: "work_orders",
    timestamps: true,
    hooks: {
      beforeCreate: async (wo) => {
        // Generate WO number like WO-2024-00042
        const year = new Date().getFullYear();
        const count = await WorkOrder.count();
        wo.woNumber = `WO-${year}-${String(count + 1).padStart(5, "0")}`;
      },
      beforeUpdate: async (wo) => {
        if (
          wo.changed("status") &&
          wo.status === "completed" &&
          !wo.completedAt
        ) {
          wo.completedAt = new Date();
        }
      },
    },
  }
);

module.exports = WorkOrder;
