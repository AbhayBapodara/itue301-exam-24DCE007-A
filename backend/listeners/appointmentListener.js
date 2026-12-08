import appointmentEvents from '../events/appointmentEvents.js';

export function registerAppointmentListeners() {
  appointmentEvents.on('appointment:booked', (appointment) => {
    console.log(
      `[Event] Appointment booked: ${appointment.appointmentNo} (${appointment.date} ${appointment.timeSlot}, ${appointment.visitType}, ₹${appointment.fee})`
    );
  });

  appointmentEvents.on('appointment:cancelled', (appointment) => {
    console.log(
      `[Event] Appointment cancelled: ${appointment.appointmentNo} — slot ${appointment.date} ${appointment.timeSlot} released`
    );
  });

  appointmentEvents.on(
    'appointment:statusUpdated',
    ({ appointmentNo, fromStatus, toStatus }) => {
      console.log(
        `[Event] Appointment status updated: ${appointmentNo} (${fromStatus} -> ${toStatus})`
      );
    }
  );
}
