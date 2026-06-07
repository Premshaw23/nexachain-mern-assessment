const mongoose = require("mongoose");

const roiHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    investment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Investment",
      required: [true, "Investment reference is required"],
    },
    amount: {
      type: Number,
      required: [true, "ROI amount is required"],
      min: 0,
    },
    date: {
      type: Date,
      required: [true, "ROI date is required"],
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
roiHistorySchema.index({ user: 1 });
roiHistorySchema.index({ investment: 1 });
roiHistorySchema.index({ user: 1, date: -1 });

// Unique compound index on investment + date to prevent double ROI
roiHistorySchema.index(
  { investment: 1, date: 1 },
  { unique: true, name: "unique_roi_per_investment_per_day" }
);

module.exports = mongoose.model("ROIHistory", roiHistorySchema);
