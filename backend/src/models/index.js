const User = require("./User");
const WorkOrder = require("./WorkOrder");
const Comment = require("./Comment");

// ── Associations ──────────────────────────────────────────────────

// A user can be assigned many work orders
User.hasMany(WorkOrder, { foreignKey: "assignedToId", as: "assignedWorkOrders" });
WorkOrder.belongsTo(User, { foreignKey: "assignedToId", as: "assignedTo" });

// A user can create many work orders
User.hasMany(WorkOrder, { foreignKey: "createdById", as: "createdWorkOrders" });
WorkOrder.belongsTo(User, { foreignKey: "createdById", as: "createdBy" });

// A work order has many comments
WorkOrder.hasMany(Comment, { foreignKey: "workOrderId", as: "comments" });
Comment.belongsTo(WorkOrder, { foreignKey: "workOrderId" });

// A comment has one author (user)
User.hasMany(Comment, { foreignKey: "authorId", as: "comments" });
Comment.belongsTo(User, { foreignKey: "authorId", as: "author" });

module.exports = { User, WorkOrder, Comment };
