const Investment = require("../models/Investment");
const ROIHistory = require("../models/ROIHistory");
const User = require("../models/User");

const normalizeToMidnightUTC = (date = new Date()) => {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

const processROIForInvestment = async (investment, processDate = new Date()) => {
  const today = normalizeToMidnightUTC(processDate);

  try {
    const roiAmount = (investment.amount * investment.dailyROIPercentage) / 100;

    await ROIHistory.create({
      user: investment.user,
      investment: investment._id,
      amount: roiAmount,
      date: today,
      status: "Credited",
    });

    await User.findByIdAndUpdate(investment.user, {
      $inc: {
        walletBalance: roiAmount,
        totalROIEarned: roiAmount,
      },
    });

    await Investment.findByIdAndUpdate(investment._id, {
      $inc: { totalROIPaid: roiAmount },
    });

    const endOfDay = normalizeToMidnightUTC(investment.endDate);
    if (today >= endOfDay) {
      await Investment.findByIdAndUpdate(investment._id, {
        status: "Completed",
      });
      console.log(`Investment ${investment._id} marked as Completed.`);
    }

    return { skipped: false, amount: roiAmount, investmentId: investment._id };
  } catch (error) {
    if (error.code === 11000) {
      console.log(
        `ROI already credited for investment ${investment._id} on ${today.toISOString().split("T")[0]}. Skipping.`
      );
      return { skipped: true, amount: 0, investmentId: investment._id };
    }

    console.error(`ROI processing failed for investment ${investment._id}:`, error.message);
    throw error;
  }
};

const processAllDailyROI = async (processDate = new Date()) => {
  console.log(`\nStarting daily ROI processing for ${processDate.toDateString()}...`);

  const activeInvestments = await Investment.find({
    status: "Active",
  });

  if (activeInvestments.length === 0) {
    console.log("No active investments found. Nothing to process.");
    return { processed: 0, skipped: 0, failed: 0, totalROIDistributed: 0 };
  }

  console.log(`Found ${activeInvestments.length} active investment(s) to process.`);

  let processed = 0;
  let skipped = 0;
  let failed = 0;
  let totalROIDistributed = 0;

  for (const investment of activeInvestments) {
    try {
      const result = await processROIForInvestment(investment, processDate);
      if (result.skipped) {
        skipped++;
      } else {
        processed++;
        totalROIDistributed += result.amount;
      }
    } catch (error) {
      failed++;
      console.error(`Failed to process investment ${investment._id}:`, error.message);
    }
  }

  const summary = { processed, skipped, failed, totalROIDistributed };
  console.log(`Daily ROI processing complete:`, summary);
  return summary;
};

module.exports = { processAllDailyROI, processROIForInvestment, normalizeToMidnightUTC };
