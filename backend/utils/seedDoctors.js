import bcrypt from 'bcrypt';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';

const SAMPLE_DOCTORS = [
  {
    name: 'Dr. Ananya Deshmukh',
    specialization: 'Internal Medicine',
    consultationFee: 750,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialization: 'Cardiology',
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Iyer',
    specialization: 'Dermatology',
    consultationFee: 650,
    isAvailable: true,
  },
  {
    name: 'Dr. Kabir Malhotra',
    specialization: 'Orthopaedics',
    consultationFee: 900,
    isAvailable: false,
  },
];

export async function seedInitialData() {
  const doctorCount = await Doctor.countDocuments();
  if (doctorCount === 0) {
    await Doctor.insertMany(SAMPLE_DOCTORS);
    console.log(
      '[Seed] Inserted 4 sample doctors (including 1 unavailable doctor).'
    );
  }

  // Ensure a default doctor account exists in User collection for DoctorPanel testing
  const doctorEmail = 'doctor@medislot.clinic';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Ananya Deshmukh',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9820011223',
      role: 'doctor',
    });
    console.log(
      '[Seed] Created default clinician user (doctor@medislot.clinic / Doctor@123).'
    );
  }
}
