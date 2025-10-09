import Image from 'next/image';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import type { Plant } from '@/lib/types';
import { Droplets, Sun, Sprout, Bell, Trash2, CalendarIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { addDays, addMinutes, format } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { toDate } from '@/lib/utils';
import type { Timestamp } from 'firebase/firestore';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { cn } from '@/lib/utils';

type PlantProfileSheetProps = {
  plant: Plant;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdatePlant: (plant: Plant) => void;
  onDeletePlant: (plantId: string) => void;
};

export function PlantProfileSheet({
  plant,
  open,
  onOpenChange,
  onUpdatePlant,
  onDeletePlant,
}: PlantProfileSheetProps) {
  const [schedule, setSchedule] = useState<Plant['wateringSchedule']>(plant.wateringSchedule);
  const [nextWateringDate, setNextWateringDate] = useState<Date | Timestamp>(plant.nextWatering);
  const [ownedSinceDateState, setOwnedSinceDate] = useState<Date | Timestamp>(plant.ownedSince);
  const [isDeleteAlertOpen, setDeleteAlertOpen] = useState(false);

  useEffect(() => {
    setSchedule(plant.wateringSchedule);
    setNextWateringDate(plant.nextWatering);
    setOwnedSinceDate(plant.ownedSince);
  }, [plant]);

  const handleSetReminder = () => {
    let nextWatering: Date;
    switch(schedule) {
      case 'daily': 
        nextWatering = addDays(new Date(), 1); 
        break;
      case 'frequent': 
        nextWatering = addDays(new Date(), 3); 
        break;
      case 'average': 
        nextWatering = addDays(new Date(), 7); 
        break;
      case 'minimum': 
        nextWatering = addDays(new Date(), 14); 
        break;
      case 'test':
        nextWatering = addMinutes(new Date(), 1);
        break;
      default: 
        nextWatering = addDays(new Date(), 7);
    }
    onUpdatePlant({ ...plant, nextWatering, wateringSchedule: schedule });
  };
  
  const handleOwnedSinceUpdate = (date: Date | undefined) => {
    if (date) {
        setOwnedSinceDate(date);
        onUpdatePlant({ ...plant, ownedSince: date });
    }
  };

  const safeNextWateringDate = nextWateringDate ? toDate(nextWateringDate) : new Date();
  const safeOwnedSinceDate = ownedSinceDateState ? toDate(ownedSinceDateState) : new Date();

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
                <h3 className="font-headline text-xl font-semibold">Owned Since</h3>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                        variant={"outline"}
                        className={cn(
                            "w-full justify-start text-left font-normal",
                            !safeOwnedSinceDate && "text-muted-foreground"
                        )}
                        >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {safeOwnedSinceDate ? format(safeOwnedSinceDate, "PPP") : <span>Pick a date</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar
                        mode="single"
                        selected={safeOwnedSinceDate}
                        onSelect={handleOwnedSinceUpdate}
                        initialFocus
                        />
                    </PopoverContent>
                </Popover>
            </div>

            <Separator className="my-6" />

            <div className="space-y-4">
                <h3 className="font-headline text-xl font-semibold">Watering Reminder</h3>
                <p className="text-sm text-muted-foreground">
                    Next watering is scheduled for {format(safeNextWateringDate, 'PPP')}.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                    <div className="space-y-2">
                        <Label htmlFor="watering-frequency">Frequency</Label>
                        <Select value={schedule} onValueChange={(value) => setSchedule(value as Plant['wateringSchedule'])}>
                            <SelectTrigger id="watering-frequency" className="bg-background">
                                <SelectValue placeholder="Select frequency" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="daily">Daily (every day)</SelectItem>
                                <SelectItem value="frequent">Frequent (every 3 days)</SelectItem>
                                <SelectItem value="average">Average (once a week)</SelectItem>
                                <SelectItem value="minimum">Minimum (every 2 weeks)</SelectItem>
                                <SelectItem value="test">in 1 minute (test)</SelectItem>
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
        <SheetFooter className="p-6">
            <AlertDialog open={isDeleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete Plant
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete your
                        plant and remove its data from our servers.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDeletePlant(plant.id)}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
