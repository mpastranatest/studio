import Image from 'next/image';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import type { Plant } from '@/lib/types';
import { Droplets, Sun, Sprout, Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { addDays, format } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type PlantProfileSheetProps = {
  plant: Plant;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdatePlant: (plant: Plant) => void;
};

export function PlantProfileSheet({
  plant,
  open,
  onOpenChange,
  onUpdatePlant,
}: PlantProfileSheetProps) {
  const [schedule, setSchedule] = useState<Plant['wateringSchedule']>(plant.wateringSchedule);
  const [nextWateringDate, setNextWateringDate] = useState(plant.nextWatering);

  useEffect(() => {
    setSchedule(plant.wateringSchedule);
    setNextWateringDate(plant.nextWatering);
  }, [plant]);

  const handleSetReminder = () => {
    let days: number;
    switch(schedule) {
      case 'frequent': days = 3; break;
      case 'average': days = 7; break;
      case 'minimum': days = 14; break;
      default: days = 7;
    }
    const nextWatering = addDays(new Date(), days);
    onUpdatePlant({ ...plant, nextWatering, wateringSchedule: schedule });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg p-0 overflow-y-auto">
        <div className="relative h-64 w-full">
          <Image
            src={plant.image}
            alt={`A photo of ${plant.name}`}
            fill
            className="object-cover"
            data-ai-hint={plant.imageHint}
            sizes="(max-width: 640px) 100vw, 512px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>
        <div className="p-6 relative -mt-16">
          <SheetHeader className="text-left">
            <SheetTitle className="font-headline text-4xl">{plant.name}</SheetTitle>
            <SheetDescription className="italic text-base">{plant.scientificName}</SheetDescription>
          </SheetHeader>

          <Separator className="my-6" />

          <div className="space-y-6">
            <h3 className="font-headline text-xl font-semibold">Care Guide</h3>
            <div className="space-y-4">
              <div className="flex gap-4 items-start">
                <div className="mt-1 flex-shrink-0 p-2 bg-secondary rounded-full">
                  <Droplets className="h-5 w-5 text-secondary-foreground" />
                </div>
                <div>
                  <h4 className="font-semibold">Watering</h4>
                  <p className="text-sm text-muted-foreground">{plant.care.watering}</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="mt-1 flex-shrink-0 p-2 bg-secondary rounded-full">
                  <Sun className="h-5 w-5 text-secondary-foreground" />
                </div>
                <div>
                  <h4 className="font-semibold">Light</h4>
                  <p className="text-sm text-muted-foreground">{plant.care.light}</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="mt-1 flex-shrink-0 p-2 bg-secondary rounded-full">
                  <Sprout className="h-5 w-5 text-secondary-foreground" />
                </div>
                <div>
                  <h4 className="font-semibold">Soil</h4>
                  <p className="text-sm text-muted-foreground">{plant.care.soil}</p>
                </div>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="space-y-4">
                <h3 className="font-headline text-xl font-semibold">Watering Reminder</h3>
                <p className="text-sm text-muted-foreground">
                    Next watering is scheduled for {format(nextWateringDate, 'PPP')}.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                    <div className="space-y-2">
                        <Label htmlFor="watering-frequency">Frequency</Label>
                        <Select value={schedule} onValueChange={(value) => setSchedule(value as Plant['wateringSchedule'])}>
                            <SelectTrigger id="watering-frequency" className="bg-background">
                                <SelectValue placeholder="Select frequency" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="frequent">Frequent (every 3 days)</SelectItem>
                                <SelectItem value="average">Average (once a week)</SelectItem>
                                <SelectItem value="minimum">Minimum (every 2 weeks)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button onClick={handleSetReminder} className="w-full sm:w-auto" variant="outline">
                        <Bell className="mr-2 h-4 w-4" />
                        Update Reminder
                    </Button>
                </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
