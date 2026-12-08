import appointmentEvents from '../events/appointmentEvents.js';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function registerReminderListeners() {
  appointmentEvents.on('appointment-booked', async (payload = {}) => {
    try {
      const { appointmentNo, doctorName, date, timeSlot } = payload;

      console.log(
        `[REMINDER] start | ${new Date().toISOString()} | ${appointmentNo} | ${doctorName} | ${date} ${timeSlot}`
      );

      // Simulate asynchronous SMS reminder dispatch (2 seconds) without blocking HTTP 201
      await delay(2000);

      console.log(
        `[REMINDER] done | ${new Date().toISOString()} | ${appointmentNo} | SMS reminder sent for ${date} ${timeSlot}`
      );
    } catch (error) {
      console.error(
        `[REMINDER] error | ${new Date().toISOString()} |`,
        error.message
      );
    }
  });
}
