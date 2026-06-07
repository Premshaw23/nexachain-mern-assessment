const express = require("express");
const router = express.Router();
const {
  createInvestment,
  getUserInvestments,
  getPlans,
} = require("../controllers/investmentController");
const { protect } = require("../middleware/auth");

// GET /api/investments/plans — Public (anyone can see available plans)
router.get("/plans", getPlans);

// All routes below require JWT authentication
router.use(protect);

// POST /api/investments — Create a new investment
router.post("/", createInvestment);

// GET /api/investments — Get all investments for the authenticated user
router.get("/", getUserInvestments);

module.exports = router;
