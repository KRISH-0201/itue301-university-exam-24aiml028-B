const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} - ${appointmentNo} (${doctorName}, ${date}, ${timeSlot})`);
    await delay(2000);
    console.log(`[REMINDER] done ${new Date().toISOString()} - SMS reminder sent for ${appointmentNo}`);
  } catch (err) {
    console.error(`[REMINDER] error ${new Date().toISOString()}:`, err.message);
  }
});
