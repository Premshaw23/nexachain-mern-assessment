const Investment = require("../models/Investment");
const { distributeReferralIncome } = require("../services/referralService");

const INVESTMENT_PLANS = {
  STARTER: {
    planName: "Starter Plan",
    planDescription: "Perfect for beginners. Low risk, steady returns.",
    durationDays: 30,
    dailyROIPercentage: 0.5,
    minAmount: 100,
  },
  GROWTH: {
    planName: "Growth Plan",
    planDescription: "Balanced plan for moderate investors.",
    durationDays: 60,
    dailyROIPercentage: 1.0,
    minAmount: 1000,
  },
  PREMIUM: {
    planName: "Premium Plan",
    planDescription: "High yield plan for serious investors.",
    durationDays: 90,
    dailyROIPercentage: 1.5,
    minAmount: 5000,
  },
};

// Create a new investment
const createInvestment = async (req, res, next) => {
  try {
    const { planKey, amount } = req.body;

    if (!planKey || !amount) {
      return res.status(400).json({
        success: false,
        message: "Please provide planKey and amount.",
      });
    }

    const plan = INVESTMENT_PLANS[planKey.toUpperCase()];
    if (!plan) {
      return res.status(400).json({
        success: false,
        message: `Invalid plan. Valid options: ${Object.keys(INVESTMENT_PLANS).join(", ")}`,
      });
    }

    if (amount < plan.minAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum investment for ${plan.planName} is Rs.${plan.minAmount}.`,
      });
    }

    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + plan.durationDays);

    const investment = await Investment.create({
      user: req.user._id,
      amount,
      planDetails: {
        planName: plan.planName,
        planDescription: plan.planDescription,
        durationDays: plan.durationDays,
      },
      startDate,
      endDate,
      dailyROIPercentage: plan.dailyROIPercentage,
      status: "Active",
    });

    // Process level income distribution in background
    distributeReferralIncome(req.user._id, investment._id, amount).catch(
      (err) => console.error("Referral income distribution error:", err)
    );

    res.status(201).json({
      success: true,
      message: "Investment created successfully.",
      data: { investment },
    });
  } catch (error) {
    next(error);
  }
};

// Get user investments
const getUserInvestments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { user: req.user._id };
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [investments, total] = await Promise.all([
      Investment.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Investment.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: {
        investments,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get all investment plans
const getPlans = async (req, res, next) => {
  try {
    const plans = Object.entries(INVESTMENT_PLANS).map(([key, plan]) => ({
      key,
      ...plan,
    }));

    res.status(200).json({
      success: true,
      data: { plans },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createInvestment, getUserInvestments, getPlans };
