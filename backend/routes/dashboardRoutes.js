const express = require("express");
const router = express.Router();
const { getDashboard, getROIHistory } = require("../controllers/dashboardController");
const { protect } = require("../middleware/auth");

// All dashboard routes require authentication
router.use(protect);

// GET /api/dashboard — Main dashboard summary
router.get("/", getDashboard);

// GET /api/dashboard/roi-history — Paginated ROI history
router.get("/roi-history", getROIHistory);

module.exports = router;
