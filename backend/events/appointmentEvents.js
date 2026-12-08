import { EventEmitter } from 'events';

class AppointmentEventEmitter extends EventEmitter {}

const appointmentEvents = new AppointmentEventEmitter();

export default appointmentEvents;
