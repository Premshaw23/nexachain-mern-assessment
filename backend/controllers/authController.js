const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};

// Register user
const register = async (req, res, next) => {
  try {
    const { fullName, email, mobile, password, referralCode } = req.body;

    if (!fullName || !email || !mobile || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide full name, email, mobile, and password.",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { mobile }],
    });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message:
          existingUser.email === email
            ? "Email is already registered."
            : "Mobile number is already registered.",
      });
    }

    let referredByUser = null;
    if (referralCode) {
      referredByUser = await User.findOne({
        referralCode: referralCode.toUpperCase(),
      });
      if (!referredByUser) {
        return res.status(400).json({
          success: false,
          message: "Invalid referral code.",
        });
      }
    }

    const user = await User.create({
      fullName,
      email,
      mobile,
      password,
      referredBy: referredByUser ? referredByUser._id : null,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Registration successful.",
      data: {
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          mobile: user.mobile,
          referralCode: user.referralCode,
          walletBalance: user.walletBalance,
          accountStatus: user.accountStatus,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login user
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password.",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.accountStatus === "Suspended") {
      return res.status(403).json({
        success: false,
        message: "Your account has been suspended. Please contact support.",
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          mobile: user.mobile,
          referralCode: user.referralCode,
          walletBalance: user.walletBalance,
          totalROIEarned: user.totalROIEarned,
          totalLevelIncomeEarned: user.totalLevelIncomeEarned,
          accountStatus: user.accountStatus,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get current user profile
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate(
      "referredBy",
      "fullName email referralCode"
    );

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
