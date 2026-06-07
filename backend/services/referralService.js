const User = require("../models/User");
const ReferralIncome = require("../models/ReferralIncome");

const LEVEL_INCOME_PERCENTAGES = {
  1: 5.0,
  2: 3.0,
  3: 2.0,
  4: 1.0,
  5: 0.5,
};

const MAX_LEVELS = Object.keys(LEVEL_INCOME_PERCENTAGES).length;

const distributeReferralIncome = async (investorId, investmentId, investmentAmount) => {
  console.log(`\nStarting referral income distribution for investor: ${investorId}`);

  let currentUserId = investorId;
  let level = 0;

  while (level < MAX_LEVELS) {
    const currentUser = await User.findById(currentUserId).select("referredBy");

    if (!currentUser || !currentUser.referredBy) {
      console.log(`No further upline found after level ${level}. Stopping.`);
      break;
    }

    level++;
    const uplineUserId = currentUser.referredBy;
    const percentage = LEVEL_INCOME_PERCENTAGES[level];

    if (!percentage) break;

    const incomeAmount = (investmentAmount * percentage) / 100;

    try {
      await ReferralIncome.create({
        receiver: uplineUserId,
        generator: investorId,
        investment: investmentId,
        level,
        amount: incomeAmount,
        status: "Credited",
      });

      await User.findByIdAndUpdate(uplineUserId, {
        $inc: {
          walletBalance: incomeAmount,
          totalLevelIncomeEarned: incomeAmount,
        },
      });

      console.log(
        `Level ${level} income credited: Rs.${incomeAmount.toFixed(2)} -> User ${uplineUserId}`
      );
    } catch (error) {
      console.error(`Failed to credit level ${level} income to ${uplineUserId}:`, error.message);
    }

    currentUserId = uplineUserId;
  }

  console.log(`Referral income distribution complete. Levels processed: ${level}`);
};

module.exports = { distributeReferralIncome, LEVEL_INCOME_PERCENTAGES };
