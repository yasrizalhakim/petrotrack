/**
 * Seed script — populates the DB with demo data for development
 * Run with: node src/seeders/seed.js
 * Requires: docker compose up (postgres must be running)
 */

require("dotenv").config();
const { connectDB } = require("../config/database");
const { User, WorkOrder, Comment } = require("../models");

const seed = async () => {
  try {
    await connectDB();
    console.log("Seeding database...");

    // Clear existing data in correct order (respect FK constraints)
    await Comment.destroy({ where: {} });
    await WorkOrder.destroy({ where: {} });
    await User.destroy({ where: {} });

    // ── Create users ────────────────────────────────────────────
    const admin = await User.create({
      name: "Ahmad Razif",
      email: "admin@petrotrack.com",
      password: "Password123!",
      role: "admin",
    });

    const supervisor = await User.create({
      name: "Siti Norzahra",
      email: "supervisor@petrotrack.com",
      password: "Password123!",
      role: "supervisor",
    });

    const tech1 = await User.create({
      name: "Redzuan Hamid",
      email: "redzuan@petrotrack.com",
      password: "Password123!",
      role: "technician",
    });

    const tech2 = await User.create({
      name: "Farouk Ismail",
      email: "farouk@petrotrack.com",
      password: "Password123!",
      role: "technician",
    });

    console.log("Users created");

    // ── Create work orders ──────────────────────────────────────
    const wo1 = await WorkOrder.create({
      title: "Inspect Centrifugal Pump P-101",
      description:
        "Routine quarterly inspection of centrifugal pump at Block B. Check seals, bearings, and impeller clearance. Record vibration readings.",
      priority: "high",
      status: "open",
      location: "Block B — Level 2, Bay 4",
      equipmentId: "PUMP-P101",
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      assignedToId: tech1.id,
      createdById: supervisor.id,
    });

    const wo2 = await WorkOrder.create({
      title: "Replace Valve V-204 Actuator",
      description:
        "Actuator on valve V-204 showing erratic behaviour. Isolate line, replace pneumatic actuator with spare from warehouse. Perform functional test after replacement.",
      priority: "critical",
      status: "in_progress",
      location: "Process Area C — Manifold Room",
      equipmentId: "VLV-V204",
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
      assignedToId: tech1.id,
      createdById: supervisor.id,
    });

    const wo3 = await WorkOrder.create({
      title: "Lubrication — Compressor K-301",
      description:
        "Scheduled lubrication of compressor bearings and cylinder rods per maintenance plan MP-K301-LUB. Use approved lubricant grade OIL-320.",
      priority: "medium",
      status: "completed",
      location: "Compressor House — Unit 3",
      equipmentId: "COMP-K301",
      assignedToId: tech2.id,
      createdById: supervisor.id,
    });

    const _wo4 = await WorkOrder.create({
      title: "Calibrate Pressure Transmitter PT-118",
      description:
        "Calibration drift detected on PT-118 during last process check. Isolate instrument, perform two-point calibration using calibrated reference gauge.",
      priority: "medium",
      status: "open",
      location: "Block A — Control Room Field Panel",
      equipmentId: "INST-PT118",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      assignedToId: tech2.id,
      createdById: admin.id,
    });

    const wo5 = await WorkOrder.create({
      title: "HVAC Filter Replacement — Control Room",
      description:
        "Monthly replacement of HVAC pre-filters and HEPA filters in the main control room. Dispose of used filters per waste management procedure WM-004.",
      priority: "low",
      status: "on_hold",
      location: "Control Room — HVAC Unit 1",
      assignedToId: tech2.id,
      createdById: supervisor.id,
    });

    console.log("Work orders created");

    // ── Create comments ─────────────────────────────────────────
    await Comment.create({
      text: "Arrived on site. Pump running but vibration readings are elevated at 6.2 mm/s. Will proceed with full inspection.",
      workOrderId: wo1.id,
      authorId: tech1.id,
    });

    await Comment.create({
      text: "Obtained isolation permit. Line depressurised and drained. Old actuator removed.",
      workOrderId: wo2.id,
      authorId: tech1.id,
    });

    await Comment.create({
      text: "New actuator fitted and connected. Waiting for instrument tech to do final stroke test.",
      workOrderId: wo2.id,
      authorId: tech1.id,
    });

    await Comment.create({
      text: "Lubrication completed as per procedure. All grease nipples filled. Next due date: 90 days.",
      workOrderId: wo3.id,
      authorId: tech2.id,
    });

    await Comment.create({
      text: "On hold — replacement filters out of stock. Requisition PR-4892 raised. Expected delivery in 5 days.",
      workOrderId: wo5.id,
      authorId: tech2.id,
    });

    console.log("Comments created");

    console.log("\n========================================");
    console.log("  Seed complete! Demo login credentials:");
    console.log("  admin@petrotrack.com      / Password123!");
    console.log("  supervisor@petrotrack.com / Password123!");
    console.log("  redzuan@petrotrack.com    / Password123!");
    console.log("  farouk@petrotrack.com     / Password123!");
    console.log("========================================\n");

    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
};

seed();
