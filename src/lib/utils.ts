import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Timestamp } from 'firebase/firestore';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toDate(timestamp: Date | Timestamp | any): Date {
  if (timestamp instanceof Date) {
    return timestamp;
  }
  // For some reason, the Timestamp object from Firestore might be serialized
  // as a plain object with seconds and nanoseconds.
  if (timestamp && typeof timestamp.seconds === 'number' && typeof timestamp.nanoseconds === 'number') {
    // This is the most reliable way to check for a Firestore-like Timestamp object
    // and convert it. Using a constructor check `timestamp.constructor.name === 'Timestamp'`
    // can be brittle.
    const { seconds, nanoseconds } = timestamp;
    return new Date(seconds * 1000 + nanoseconds / 1000000);
  }
  // Fallback for when it might already be a string or number that Date can parse.
  return new Date(timestamp);
}
