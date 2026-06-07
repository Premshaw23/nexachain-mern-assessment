const User = require("../models/User");
const Investment = require("../models/Investment");
const ROIHistory = require("../models/ROIHistory");
const ReferralIncome = require("../models/ReferralIncome");

// Get dashboard summary
const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [user, investmentStats, recentROI, recentReferralIncome, chartData] =
      await Promise.all([
        User.findById(userId).select(
          "fullName walletBalance totalROIEarned totalLevelIncomeEarned referralCode"
        ),

        Investment.aggregate([
          { $match: { user: userId } },
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
              totalAmount: { $sum: "$amount" },
            },
          },
        ]),

        ROIHistory.find({ user: userId })
          .sort({ date: -1 })
          .limit(5)
          .populate("investment", "planDetails.planName amount"),

        ReferralIncome.find({ receiver: userId })
          .sort({ date: -1 })
          .limit(5)
          .populate("generator", "fullName email"),

        ROIHistory.aggregate([
          {
            $match: {
              user: userId,
              date: {
                $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
              },
            },
          },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$date" },
              },
              totalROI: { $sum: "$amount" },
            },
          },
          { $sort: { _id: 1 } },
        ]),
      ]);

    const investmentSummary = {
      active: { count: 0, totalAmount: 0 },
      completed: { count: 0, totalAmount: 0 },
      cancelled: { count: 0, totalAmount: 0 },
      overall: { count: 0, totalAmount: 0 },
    };

    investmentStats.forEach(({ _id, count, totalAmount }) => {
      const key = _id.toLowerCase();
      investmentSummary[key] = { count, totalAmount };
      investmentSummary.overall.count += count;
      investmentSummary.overall.totalAmount += totalAmount;
    });

    res.status(200).json({
      success: true,
      data: {
        user: {
          fullName: user.fullName,
          referralCode: user.referralCode,
          walletBalance: user.walletBalance,
          totalROIEarned: user.totalROIEarned,
          totalLevelIncomeEarned: user.totalLevelIncomeEarned,
        },
        investments: investmentSummary,
        recentROI,
        recentReferralIncome,
        chartData: {
          label: "Daily ROI (Last 7 Days)",
          data: chartData.map((d) => ({
            date: d._id,
            amount: d.totalROI,
          })),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get paginated ROI history
const getROIHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [history, total] = await Promise.all([
      ROIHistory.find({ user: req.user._id })
        .sort({ date: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate("investment", "planDetails.planName amount dailyROIPercentage"),
      ROIHistory.countDocuments({ user: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        history,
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

module.exports = { getDashboard, getROIHistory };
