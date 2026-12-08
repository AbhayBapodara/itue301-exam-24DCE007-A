import NodeCache from 'node-cache';

export const DOCTORS_CACHE_KEY = 'doctors:all';
export const DOCTORS_CACHE_TTL_SECONDS = 60;

const cache = new NodeCache({ stdTTL: DOCTORS_CACHE_TTL_SECONDS });

export default cache;
