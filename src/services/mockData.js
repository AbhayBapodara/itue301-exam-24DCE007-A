export const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export const APPOINTMENT_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

export const VISIT_TYPES = ['in-person', 'video'];

export const DOCTORS_SEED = [
  {
    id: 'doc-1',
    name: 'Dr. Ananya Deshmukh',
    specialty: 'Internal Medicine',
    qualification: 'MD, General Medicine',
    consultationFee: 750,
    room: 'Suite 204 · East Wing',
  },
  {
    id: 'doc-2',
    name: 'Dr. Rohan Kulkarni',
    specialty: 'Cardiology',
    qualification: 'DM, Cardiology',
    consultationFee: 1200,
    room: 'Suite 308 · Heart Care',
  },
  {
    id: 'doc-3',
    name: 'Dr. Meera Iyer',
    specialty: 'Dermatology',
    qualification: 'MD, Dermatology',
    consultationFee: 650,
    room: 'Suite 112 · West Wing',
  },
  {
    id: 'doc-4',
    name: 'Dr. Kabir Malhotra',
    specialty: 'Orthopaedics',
    qualification: 'MS, Orthopaedics',
    consultationFee: 900,
    room: 'Suite 215 · Mobility Clinic',
  },
];

export const INITIAL_APPOINTMENTS = [
  {
    appointmentNo: 'MS-2026-1041',
    patientName: 'Aarav Patel',
    doctorId: 'doc-1',
    doctorName: 'Dr. Ananya Deshmukh',
    date: '2026-12-10',
    timeSlot: '09:30',
    visitType: 'video',
    status: 'booked',
    fee: 600,
  },
  {
    appointmentNo: 'MS-2026-1038',
    patientName: 'Aarav Patel',
    doctorId: 'doc-2',
    doctorName: 'Dr. Rohan Kulkarni',
    date: '2026-12-09',
    timeSlot: '10:30',
    visitType: 'in-person',
    status: 'checked-in',
    fee: 1200,
  },
  {
    appointmentNo: 'MS-2026-1035',
    patientName: 'Neha Verma',
    doctorId: 'doc-1',
    doctorName: 'Dr. Ananya Deshmukh',
    date: '2026-12-08',
    timeSlot: '11:00',
    visitType: 'in-person',
    status: 'in-consultation',
    fee: 750,
  },
  {
    appointmentNo: 'MS-2026-1029',
    patientName: 'Aarav Patel',
    doctorId: 'doc-3',
    doctorName: 'Dr. Meera Iyer',
    date: '2026-12-05',
    timeSlot: '12:00',
    visitType: 'video',
    status: 'completed',
    fee: 520,
  },
  {
    appointmentNo: 'MS-2026-1022',
    patientName: 'Aarav Patel',
    doctorId: 'doc-4',
    doctorName: 'Dr. Kabir Malhotra',
    date: '2026-12-03',
    timeSlot: '09:00',
    visitType: 'in-person',
    status: 'cancelled',
    fee: 900,
  },
];
