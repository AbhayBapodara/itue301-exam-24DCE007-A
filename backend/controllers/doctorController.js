import Doctor from '../models/Doctor.js';
import cache, {
  DOCTORS_CACHE_KEY,
  DOCTORS_CACHE_TTL_SECONDS,
} from '../utils/cache.js';

export async function getDoctors(_req, res, next) {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);

    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ doctors: cachedDoctors });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(DOCTORS_CACHE_KEY, doctors, DOCTORS_CACHE_TTL_SECONDS);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({ doctors });
  } catch (error) {
    next(error);
  }
}

export async function updateDoctor(req, res, next) {
  try {
    const allowedFields = [
      'isAvailable',
      'consultationFee',
      'specialization',
      'name',
    ];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body && req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'No valid doctor fields provided for update.',
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!doctor) {
      return res.status(404).json({
        message: 'Doctor not found.',
      });
    }

    // Invalidate cached doctors list so subsequent GET reflects updated doctor data
    cache.del(DOCTORS_CACHE_KEY);

    res.status(200).json({ doctor });
  } catch (error) {
    next(error);
  }
}
