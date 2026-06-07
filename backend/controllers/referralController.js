const User = require("../models/User");
const ReferralIncome = require("../models/ReferralIncome");

// Get direct referrals (Level 1)
const getDirectReferrals = async (req, res, next) => {
  try {
    const directReferrals = await User.find({ referredBy: req.user._id })
      .select("fullName email mobile referralCode accountStatus createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        count: directReferrals.length,
        referrals: directReferrals,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Build multi-level referral hierarchy tree
const getReferralTree = async (req, res, next) => {
  try {
    const MAX_LEVELS = 10;

    const buildTree = async (parentIds, currentLevel) => {
      if (currentLevel > MAX_LEVELS || parentIds.length === 0) return [];

      const children = await User.find({ referredBy: { $in: parentIds } })
        .select("_id fullName email referralCode accountStatus createdAt referredBy")
        .lean();

      if (children.length === 0) return [];

      const childrenByParent = {};
      children.forEach((child) => {
        const parentId = child.referredBy.toString();
        if (!childrenByParent[parentId]) childrenByParent[parentId] = [];
        childrenByParent[parentId].push(child);
      });

      const childIds = children.map((c) => c._id);
      const grandchildren = await buildTree(childIds, currentLevel + 1);

      const grandchildrenByParent = {};
      grandchildren.forEach((gc) => {
        const pId = gc.referredBy.toString();
        if (!grandchildrenByParent[pId]) grandchildrenByParent[pId] = [];
        grandchildrenByParent[pId].push(gc);
      });

      return children.map((child) => ({
        ...child,
        level: currentLevel,
        children: grandchildrenByParent[child._id.toString()] || [],
      }));
    };

    const tree = await buildTree([req.user._id], 1);

    const countMembers = (nodes) => {
      return nodes.reduce((acc, node) => acc + 1 + countMembers(node.children), 0);
    };

    res.status(200).json({
      success: true,
      data: {
        root: {
          id: req.user._id,
          fullName: req.user.fullName,
          email: req.user.email,
          referralCode: req.user.referralCode,
        },
        totalMembers: countMembers(tree),
        tree,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get referral income history
const getReferralIncomeHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, level } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { receiver: req.user._id };
    if (level) query.level = parseInt(level);

    const [incomeHistory, total] = await Promise.all([
      ReferralIncome.find(query)
        .sort({ date: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate("generator", "fullName email referralCode"),
      ReferralIncome.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: {
        incomeHistory,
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

module.exports = { getDirectReferrals, getReferralTree, getReferralIncomeHistory };
