import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Plant } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { useEffect, useState } from 'react';

type PlantCardProps = {
  plant: Plant;
  onSelect: () => void;
};

export function PlantCard({ plant, onSelect }: PlantCardProps) {
  const [nextWateringIn, setNextWateringIn] = useState('');

  useEffect(() => {
    setNextWateringIn(formatDistanceToNow(plant.nextWatering, { addSuffix: true }));
  }, [plant.nextWatering]);

  return (
    <Card
      className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer"
      onClick={onSelect}
    >
      <CardHeader className="p-0">
        <div className="relative aspect-[3/4] w-full">
          <Image
            src={plant.image}
            alt={`A photo of ${plant.name}`}
            fill
            className="object-cover"
            data-ai-hint={plant.imageHint}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <CardTitle className="font-headline text-2xl mb-1 truncate">{plant.name}</CardTitle>
        <p className="text-sm text-muted-foreground italic truncate">{plant.scientificName}</p>
        {nextWateringIn && (
          <p className="text-sm text-foreground mt-2">
            Next watering: <span className="font-medium">{nextWateringIn}</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
