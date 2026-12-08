import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { connectDB } from './config/db.js';
import { registerAppointmentListeners } from './listeners/appointmentListener.js';
import { registerReminderListeners } from './listeners/reminderListener.js';
import { globalErrorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import authRoutes from './routes/authRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import { seedInitialData } from './utils/seedDoctors.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    exposedHeaders: ['X-Cache'],
  })
);
app.use(express.json());
app.use(requestLogger);

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'MediSlot API' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

async function startServer() {
  try {
    await connectDB();
    await seedInitialData();
    registerAppointmentListeners();
    registerReminderListeners();

    app.listen(PORT, () => {
      console.log(`[Server] MediSlot API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Startup Error]', error.message);
    process.exit(1);
  }
}

startServer();
