import type { Plant } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { addDays } from 'date-fns';

const careInstructions = {
  monstera: {
    watering: 'Water every 1-2 weeks, allowing soil to dry out between waterings.',
    light: 'Thrives in bright to medium indirect light. Not suited for intense, direct sun.',
    soil: 'Use a peat-based potting mix. Needs well-draining soil.',
  },
  snake: {
    watering: 'Water every 2-8 weeks. Be careful not to overwater.',
    light: 'Prefers indirect light but can tolerate low light and some direct sun.',
    soil: 'Use a well-draining potting mix, like a cactus or succulent mix.',
  },
  fiddle: {
    watering: 'Water when the top inch of soil is dry. About once a week.',
    light: 'Lots of bright, indirect light. Can handle some morning sun.',
    soil: 'Any well-draining, standard potting soil will do.',
  },
};

// This data is now for demonstration and will not be used when a user is logged in.
export const initialPlants: Omit<Plant, 'userId' | 'id'>[] = [
  {
    name: 'Monty',
    scientificName: 'Monstera Deliciosa',
    image: PlaceHolderImages[0].imageUrl,
    imageHint: PlaceHolderImages[0].imageHint,
    care: careInstructions.monstera,
    wateringSchedule: 'average',
    nextWatering: addDays(new Date(), 3),
  },
  {
    name: 'Sly',
    scientificName: 'Dracaena trifasciata',
    image: PlaceHolderImages[1].imageUrl,
    imageHint: PlaceHolderImages[1].imageHint,
    care: careInstructions.snake,
    wateringSchedule: 'minimum',
    nextWatering: addDays(new Date(), 10),
  },
  {
    name: 'Figaro',
    scientificName: 'Ficus lyrata',
    image: PlaceHolderImages[2].imageUrl,
    imageHint: PlaceHolderImages[2].imageHint,
    care: careInstructions.fiddle,
    wateringSchedule: 'average',
    nextWatering: addDays(new Date(), 1),
  },
];
