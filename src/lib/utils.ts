import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Timestamp } from 'firebase/firestore';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toDate(timestamp: Date | Timestamp): Date {
  if (timestamp instanceof Date) {
    return timestamp;
  }
  // For some reason, the Timestamp object from Firestore might be serialized
  // as a plain object with seconds and nanoseconds.
  if (timestamp && typeof timestamp.seconds === 'number' && typeof timestamp.nanoseconds === 'number') {
    return new (timestamp.constructor as any)(timestamp.seconds, timestamp.nanoseconds).toDate();
  }
  // Fallback for when it's already a JS Date object or something else.
  return new Date(timestamp as any);
}
