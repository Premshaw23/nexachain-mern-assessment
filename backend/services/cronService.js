const cron = require("node-cron");
const { processAllDailyROI } = require("./roiService");

let isRunning = false;

const runROIJob = async () => {
  if (isRunning) {
    console.warn("ROI job is already running. Skipping this trigger.");
    return;
  }

  isRunning = true;
  const startTime = Date.now();

  try {
    console.log(`\n============================================================`);
    console.log(`CRON JOB STARTED: ${new Date().toISOString()}`);
    console.log(`============================================================`);

    const summary = await processAllDailyROI(new Date());

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`\n============================================================`);
    console.log(`CRON JOB COMPLETED in ${duration}s`);
    console.log(`   Processed : ${summary.processed} investments`);
    console.log(`   Skipped   : ${summary.skipped} (already credited today)`);
    console.log(`   Failed    : ${summary.failed}`);
    console.log(`   Total ROI : Rs.${summary.totalROIDistributed.toFixed(2)}`);
    console.log(`============================================================\n`);
  } catch (error) {
    console.error(`CRON JOB FAILED:`, error.message);
  } finally {
    isRunning = false;
  }
};

const initCronJobs = () => {
  const job = cron.schedule(
    "0 0 * * *",
    async () => {
      await runROIJob();
    },
    {
      scheduled: true,
      timezone: "Asia/Kolkata",
    }
  );

  console.log("Cron job scheduled: Daily ROI processing at 12:00 AM IST");
  return job;
};

module.exports = { initCronJobs, runROIJob };
