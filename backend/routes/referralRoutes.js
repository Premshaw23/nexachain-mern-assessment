const express = require("express");
const router = express.Router();
const {
  getDirectReferrals,
  getReferralTree,
  getReferralIncomeHistory,
} = require("../controllers/referralController");
const { protect } = require("../middleware/auth");

// All referral routes require authentication
router.use(protect);

// GET /api/referrals/direct — Get direct (level 1) referrals
router.get("/direct", getDirectReferrals);

// GET /api/referrals/tree — Get full referral hierarchy
router.get("/tree", getReferralTree);

// GET /api/referrals/income — Get referral income history
router.get("/income", getReferralIncomeHistory);

module.exports = router;
