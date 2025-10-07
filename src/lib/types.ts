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
  wateringSchedule: 'frequent' | 'average' | 'minimum';
  nextWatering: Date;
};

export type PlantIdentificationResult = {
  commonName: string;
  scientificName: string;
  confidenceLevel: number;
};
