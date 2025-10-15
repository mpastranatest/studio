import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { Plant, UserProfile } from '@/lib/types';
import { formatDistanceToNowStrict, isPast } from 'date-fns';
import { useEffect, useState } from 'react';
import { Star, Droplets, CalendarDays, User } from 'lucide-react';
import { Button } from './ui/button';
import { cn, toDate } from '@/lib/utils';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

type PlantCardProps = {
  plant: Plant;
  onSelect: () => void;
  isFavorite: boolean;
  onSetFavorite: () => void;
  onWateringDue: (plant: Plant) => void;
  onWater?: () => void;
  owner?: UserProfile;
};

export function PlantCard({ plant, onSelect, isFavorite, onSetFavorite, onWateringDue, onWater, owner }: PlantCardProps) {
  const [nextWateringIn, setNextWateringIn] = useState('');
  const [isDue, setIsDue] = useState(false);
  const [ownedFor, setOwnedFor] = useState('');

  const getAvatarFallback = (name?: string | null) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };

  useEffect(() => {
    if (plant.ownedSince) {
      const ownedSinceDate = toDate(plant.ownedSince);
      setOwnedFor(formatDistanceToNowStrict(ownedSinceDate, { addSuffix: false }));
      
      const interval = setInterval(() => {
        setOwnedFor(formatDistanceToNowStrict(ownedSinceDate, { addSuffix: false }));
      }, 60000); // Update every minute
      
      return () => clearInterval(interval);
    }
  }, [plant.ownedSince]);

  useEffect(() => {
    const nextWateringDate = toDate(plant.nextWatering);

    const updateWateringText = () => {
      if (isPast(nextWateringDate)) {
        setNextWateringIn('Needs watering!');
        setIsDue(true);
        return 'stop';
      } else {
        setNextWateringIn(formatDistanceToNowStrict(nextWateringDate, { addSuffix: true }));
        setIsDue(false);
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

  const handleWaterClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if(onWater) {
      onWater();
    }
  }

  const cardContent = (
    <>
      <CardHeader className="p-0 relative">
        {onSetFavorite && (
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
        )}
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
      <CardContent className="p-4 flex-grow">
        <CardTitle className="font-headline text-2xl mb-1 truncate">{plant.name}</CardTitle>
        <p className="text-sm text-muted-foreground italic truncate">{plant.scientificName}</p>
        
        {owner && (
          <Link href={`/profile/${owner.uid}`} onClick={(e) => e.stopPropagation()} className="group/owner flex items-center gap-2 mt-2">
              <Avatar className="h-6 w-6">
                  <AvatarImage src={owner.photoURL} />
                  <AvatarFallback>{getAvatarFallback(owner.displayName)}</AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground group-hover/owner:underline">{owner.displayName}</span>
          </Link>
        )}

        {ownedFor && !owner && ( // Only show owned for on personal profile
          <div className="flex items-center text-sm text-muted-foreground mt-2">
            <CalendarDays className="mr-1.5 h-4 w-4 flex-shrink-0" />
            <span>Owned for {ownedFor}</span>
          </div>
        )}
        {nextWateringIn && !owner && ( // only show watering on personal profile
          <p className={cn("text-sm mt-1", isDue ? "text-destructive font-bold" : "text-foreground")}>
            Next watering: <span className="font-medium">{nextWateringIn}</span>
          </p>
        )}
      </CardContent>
    </>
  );

  return (
    <Card
      className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1 group flex flex-col"
    >
      {onSelect && onSelect !== (() => {}) ? (
        <div onClick={onSelect} className="cursor-pointer flex flex-col flex-grow">
          {cardContent}
        </div>
      ) : (
        <div className="flex flex-col flex-grow">
          {cardContent}
        </div>
      )}
      
      {isDue && onWater && (
        <CardFooter className="p-4 pt-0">
          <Button onClick={handleWaterClick} className="w-full">
            <Droplets className="mr-2 h-4 w-4" />
            Water
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}