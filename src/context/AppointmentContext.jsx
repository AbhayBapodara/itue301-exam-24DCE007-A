import { createContext, useContext, useEffect, useState } from 'react';
import {
  cancelAppointment,
  createAppointment,
  getAppointments,
  getDoctors,
  updateAppointmentStatus,
} from '../services/appointmentService';
import { useAuth } from './AuthContext';

export const AppointmentContext = createContext(null);

export function AppointmentProvider({ children }) {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadInitialData() {
      setLoading(true);
      try {
        const [doctorList, appointmentList] = await Promise.all([
          getDoctors(token),
          getAppointments(token),
        ]);
        if (isMounted) {
          setDoctors(doctorList);
          setAppointments(appointmentList);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, [token]);

  async function bookAppointment(payload) {
    const created = await createAppointment(payload, token);
    setAppointments((prev) => [created, ...prev]);
    return created;
  }

  async function cancelByAppointmentNo(appointmentNo) {
    await cancelAppointment(appointmentNo, token);
    setAppointments((prev) =>
      prev.map((item) =>
        item.appointmentNo === appointmentNo
          ? { ...item, status: 'cancelled' }
          : item
      )
    );
  }

  async function changeAppointmentStatus(appointmentNo, nextStatus) {
    await updateAppointmentStatus(appointmentNo, nextStatus, token);
    setAppointments((prev) =>
      prev.map((item) =>
        item.appointmentNo === appointmentNo
          ? { ...item, status: nextStatus }
          : item
      )
    );
  }

  return (
    <AppointmentContext.Provider
      value={{
        doctors,
        appointments,
        loading,
        bookAppointment,
        cancelByAppointmentNo,
        changeAppointmentStatus,
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
}

export function useAppointments() {
  const context = useContext(AppointmentContext);
  if (!context) {
    throw new Error(
      'useAppointments must be used within an AppointmentProvider'
    );
  }
  return context;
}
