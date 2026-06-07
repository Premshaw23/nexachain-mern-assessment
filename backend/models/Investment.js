const mongoose = require("mongoose");

const investmentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    amount: {
      type: Number,
      required: [true, "Investment amount is required"],
      min: [100, "Minimum investment amount is ₹100"],
    },
    planDetails: {
      planName: {
        type: String,
        required: [true, "Plan name is required"],
        trim: true,
      },
      planDescription: {
        type: String,
        trim: true,
      },
      durationDays: {
        type: Number,
        required: [true, "Plan duration in days is required"],
        min: 1,
      },
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },
    dailyROIPercentage: {
      type: Number,
      required: [true, "Daily ROI percentage is required"],
      min: [0.01, "Daily ROI must be positive"],
      max: [100, "Daily ROI cannot exceed 100%"],
    },
    status: {
      type: String,
      enum: ["Active", "Completed", "Cancelled"],
      default: "Active",
    },
    totalROIPaid: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
investmentSchema.index({ user: 1 });
investmentSchema.index({ status: 1 });
investmentSchema.index({ user: 1, status: 1 });
investmentSchema.index({ endDate: 1, status: 1 });

// Expected total ROI virtual
investmentSchema.virtual("expectedTotalROI").get(function () {
  return (
    (this.amount * this.dailyROIPercentage * this.planDetails.durationDays) /
    100
  );
});

// Auto-calculate end date if not provided
investmentSchema.pre("save", function (next) {
  if (this.isNew && !this.endDate) {
    const end = new Date(this.startDate);
    end.setDate(end.getDate() + this.planDetails.durationDays);
    this.endDate = end;
  }
  next();
});

module.exports = mongoose.model("Investment", investmentSchema);
