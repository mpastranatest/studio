import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Plant } from '@/lib/types';
import { formatDistanceToNowStrict, isPast } from 'date-fns';
import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { Button } from './ui/button';
import { cn, toDate } from '@/lib/utils';

type PlantCardProps = {
  plant: Plant;
  onSelect: () => void;
  isFavorite: boolean;
  onSetFavorite: () => void;
  onWateringDue: (plant: Plant) => void;
};

export function PlantCard({ plant, onSelect, isFavorite, onSetFavorite, onWateringDue }: PlantCardProps) {
  const [nextWateringIn, setNextWateringIn] = useState('');

  useEffect(() => {
    const nextWateringDate = toDate(plant.nextWatering);

    const updateWateringText = () => {
      if (isPast(nextWateringDate)) {
        setNextWateringIn('Needs watering!');
        return 'stop';
      } else {
        setNextWateringIn(formatDistanceToNowStrict(nextWateringDate, { addSuffix: true }));
        return 'continue';
      }
    };
    
    // Initial update
    updateWateringText();

    // Set up interval to update every second
    const interval = setInterval(() => {
        const status = updateWateringText();
        if (status === 'stop') {
            onWateringDue(plant);
            clearInterval(interval);
        }
    }, 1000);

    // Clean up interval on component unmount or when plant changes
    return () => clearInterval(interval);
  }, [plant, onWateringDue]);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSetFavorite();
  };

  return (
    <Card
      className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer group"
      onClick={onSelect}
    >
      <CardHeader className="p-0 relative">
        <div className="absolute top-2 right-2 z-10">
            <Button 
                variant="ghost" 
                size="icon" 
                className={cn(
                    "h-8 w-8 rounded-full bg-white/20 hover:bg-white/40 text-white transition-colors", 
                    isFavorite ? "text-yellow-400" : "text-white/70"
                )}
                onClick={handleFavoriteClick}
                aria-label="Set as favorite"
            >
                <Star className={cn("h-5 w-5", isFavorite && "fill-current")} />
            </Button>
        </div>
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
