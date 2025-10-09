import type { Timestamp } from 'firebase/firestore';

export type Plant = {
  id: string;
  name: string;
  scientificName: string;
  image: string;
  imageHint: string;
  care: {
    watering: string;
    light: string;
    soil: string;
  };
  wateringSchedule: 'daily' | 'frequent' | 'average' | 'minimum' | 'test';
  nextWatering: Date | Timestamp;
  userId: string;
  ownedSince: Date | Timestamp;
};

export type PlantIdentificationResult = {
  commonName: string;
  scientificName: string;
  confidenceLevel: number;
};

export type UserProfile = {
  uid: string;
  username: string;
  displayName: string;
  email: string;
  country?: string;
  city?: string;
  favoritePlantId?: string | null;
  photoURL?: string;
  careStreak?: number;
  lastWateredDate?: string;
}
