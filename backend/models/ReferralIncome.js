const mongoose = require("mongoose");

const referralIncomeSchema = new mongoose.Schema(
  {
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Receiver user is required"],
    },
    generator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Generator user is required"],
    },
    investment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Investment",
      required: [true, "Related investment is required"],
    },
    level: {
      type: Number,
      required: [true, "Referral level is required"],
      min: 1,
      max: 10,
    },
    amount: {
      type: Number,
      required: [true, "Income amount is required"],
      min: 0,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["Credited", "Pending", "Failed"],
      default: "Credited",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
referralIncomeSchema.index({ receiver: 1 });
referralIncomeSchema.index({ generator: 1 });
referralIncomeSchema.index({ receiver: 1, date: -1 });
referralIncomeSchema.index({ investment: 1, level: 1 });

module.exports = mongoose.model("ReferralIncome", referralIncomeSchema);
