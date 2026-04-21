const { User } = require("../models");

// GET /api/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password"] },
      where: { isActive: true },
      order: [["name", "ASC"]],
    });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

// GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["password"] },
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch user" });
  }
};

// PATCH /api/users/:id/deactivate
const deactivateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    await user.update({ isActive: false });
    res.json({ message: "User deactivated" });
  } catch (err) {
    res.status(500).json({ error: "Failed to deactivate user" });
  }
};

module.exports = { getAllUsers, getUserById, deactivateUser };
