import appointmentEvents from '../events/appointmentEvents.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import { generateAppointmentNo } from '../utils/generateAppointmentNo.js';

const ALLOWED_STATUS_TRANSITIONS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

export async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        message: 'Selected doctor was not found.',
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        message: `${doctor.name} is currently unavailable for appointments.`,
      });
    }

    const existingBooking = await Appointment.findOne({
      doctorId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingBooking) {
      return res.status(409).json({
        message: `Slot on ${date} at ${timeSlot} is already occupied for ${doctor.name}.`,
      });
    }

    // Fee is always calculated on the backend
    const fee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId: doctor._id,
      date,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    });

    const populated = await Appointment.findById(appointment._id).populate(
      'doctorId',
      'name specialization consultationFee'
    );

    appointmentEvents.emit('appointment-booked', {
      appointmentNo: populated.appointmentNo,
      doctorName: populated.doctorId?.name || doctor.name,
      date: populated.date,
      timeSlot: populated.timeSlot,
    });

    res.status(201).json({
      appointment: populated,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization consultationFee')
      .sort({ createdAt: -1, date: -1 });

    res.status(200).json({ appointments });
  } catch (error) {
    next(error);
  }
}

export async function getDoctorAppointments(_req, res, next) {
  try {
    const appointments = await Appointment.find()
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization consultationFee isAvailable')
      .sort({ createdAt: -1, date: -1 });

    res.status(200).json({ appointments });
  } catch (error) {
    next(error);
  }
}

export async function cancelAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        message: 'You are not authorized to cancel this appointment.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        message: `Only booked appointments can be cancelled (current status: ${appointment.status}).`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    const populated = await Appointment.findById(appointment._id).populate(
      'doctorId',
      'name specialization consultationFee'
    );

    appointmentEvents.emit('appointment:cancelled', populated);

    res.status(200).json({
      appointment: populated,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAppointmentStatus(req, res, next) {
  try {
    const { status: nextStatus } = req.body || {};

    if (!nextStatus) {
      return res.status(400).json({
        message: 'Target status is required.',
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found.',
      });
    }

    const previousStatus = appointment.status;
    const expectedNext = ALLOWED_STATUS_TRANSITIONS[previousStatus];

    if (!expectedNext || expectedNext !== nextStatus) {
      return res.status(400).json({
        message: `Invalid status transition from "${previousStatus}" to "${nextStatus}". Allowed sequence: booked → checked-in → in-consultation → completed.`,
      });
    }

    appointment.status = nextStatus;
    await appointment.save();

    const populated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization consultationFee isAvailable');

    appointmentEvents.emit('appointment:statusUpdated', {
      appointmentNo: populated.appointmentNo,
      fromStatus: previousStatus,
      toStatus: nextStatus,
    });

    res.status(200).json({
      appointment: populated,
    });
  } catch (error) {
    next(error);
  }
}
