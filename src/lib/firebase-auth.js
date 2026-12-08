// Client-only. Import this file only from 'use client' components.
import { getAuth } from 'firebase/auth';
import { app } from './firebase';

export const auth = getAuth(app);
