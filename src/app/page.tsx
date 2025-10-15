
'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { Leaf, Plus, LogOut, User as UserIcon, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AddPlantDialog } from '@/components/add-plant-dialog';
import { PlantCard } from '@/components/plant-card';
import type { Plant, UserProfile } from '@/lib/types';
import { PlantProfileSheet } from '@/components/plant-profile-sheet';
import { useUser } from '@/firebase/auth/use-user';
import { useRouter } from 'next/navigation';
import { getAuth, signOut } from 'firebase/auth';
import { useCollection } from '@/firebase/firestore/use-collection';
import { useDoc } from '@/firebase/firestore/use-doc';
import { collection, addDoc, updateDoc, doc, deleteDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Link from 'next/link';
import { UserSearch } from '@/components/user-search';
import { addDays, addMinutes, isToday, isYesterday, startOfDay } from 'date-fns';
import { toDate } from '@/lib/utils';

export default function Home() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userProfileRef = useMemo(() => {
    if (!user || !firestore) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);
  
  const { data: userProfile } = useDoc<UserProfile>(userProfileRef);

  const plantsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return collection(firestore, `users/${user.uid}/plants`);
  }, [firestore, user]);

  const { data: plants, loading: plantsLoading, error } = useCollection<Plant>(plantsQuery);

  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [isAddPlantDialogOpen, setAddPlantDialogOpen] = useState(false);
  const [isProfileSheetOpen, setProfileSheetOpen] = useState(false);
  const [notifiedPlantIds, setNotifiedPlantIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/login');
    }
  }, [user, userLoading, router]);

  const handleWateringDue = useCallback((plant: Plant) => {
    if (!notifiedPlantIds.has(plant.id)) {
      toast({
        title: 'Watering Reminder',
        description: `${plant.name} needs watering!`,
      });
      setNotifiedPlantIds(prev => new Set(prev).add(plant.id));
    }
  }, [toast, notifiedPlantIds]);

  const handleSignOut = async () => {
    const auth = getAuth();
    await signOut(auth);
    router.push('/login');
  };

  const handleAddPlant = (newPlant: Omit<Plant, 'id' | 'nextWatering' | 'userId' | 'ownedSince'>) => {
    if (!plantsQuery || !user) return;
    
    const plantData = {
      ...newPlant,
      userId: user.uid,
      nextWatering: Timestamp.fromDate(addDays(new Date(), 1)),
      ownedSince: Timestamp.now(),
      wateringSchedule: 'daily',
    };

    addDoc(plantsQuery, plantData)
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: plantsQuery.path,
          operation: 'create',
          requestResourceData: plantData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const handleUpdatePlant = (updatedPlant: Plant) => {
    if (!firestore || !user) return;
    const { id, ...data } = updatedPlant;
    const plantRef = doc(firestore, `users/${user.uid}/plants`, id);

    const dataToUpdate: any = {
      ...data,
    };

    if (data.nextWatering) {
      dataToUpdate.nextWatering = Timestamp.fromDate(toDate(data.nextWatering));
    }
    
    // Check if ownedSince exists before converting
    if (data.ownedSince) {
      dataToUpdate.ownedSince = Timestamp.fromDate(toDate(data.ownedSince));
    } else {
      // If it doesn't exist (e.g., for older plants before this field was added), set it to now.
      dataToUpdate.ownedSince = Timestamp.now();
    }
    
    updateDoc(plantRef, dataToUpdate)
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: plantRef.path,
          operation: 'update',
          requestResourceData: dataToUpdate,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
      
    if (selectedPlant?.id === id) {
        const newSelectedPlant: Plant = {
            ...updatedPlant,
            nextWatering: dataToUpdate.nextWatering,
            ownedSince: dataToUpdate.ownedSince
        };
        setSelectedPlant(newSelectedPlant);
    }
    setNotifiedPlantIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
    });
  };

  const handleWaterPlant = (plant: Plant) => {
    let nextWatering: Date;
    switch(plant.wateringSchedule) {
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
    handleUpdatePlant({ ...plant, nextWatering });
    updateCareStreak();
    toast({
        title: "Watered!",
        description: `Next watering for ${plant.name} is scheduled.`
    })
  };

  const updateCareStreak = () => {
    if (!userProfileRef || !userProfile) return;

    const today = startOfDay(new Date());
    const lastWatered = userProfile.lastWateredDate ? toDate(userProfile.lastWateredDate) : null;
    let newStreak = userProfile.careStreak || 0;

    if (!lastWatered) {
      // First watering ever
      newStreak = 1;
    } else if (!isToday(lastWatered)) {
        if (isYesterday(lastWatered)) {
            // Continued the streak
            newStreak++;
        } else {
            // Missed a day, reset streak
            newStreak = 1;
        }
    }
    // If watered today, streak doesn't change until tomorrow.

    const profileUpdate: Partial<UserProfile> = {
        careStreak: newStreak,
        lastWateredDate: today.toISOString(),
    }
    updateDoc(userProfileRef, profileUpdate);
  };
  
  const handleDeletePlant = (plantId: string) => {
    if (!firestore || !user || !userProfileRef) return;
    const plantRef = doc(firestore, `users/${user.uid}/plants`, plantId);
    deleteDoc(plantRef)
      .then(() => {
        toast({ title: 'Plant deleted' });
        setProfileSheetOpen(false);
        setSelectedPlant(null);
        if (userProfile?.favoritePlantId === plantId) {
          updateDoc(userProfileRef, { favoritePlantId: null });
        }
      })
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: plantRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const handleSetFavorite = (plantId: string) => {
    if (!userProfileRef) return;
    updateDoc(userProfileRef, { favoritePlantId: plantId });
  };

  const handleSelectPlant = (plant: Plant) => {
    setSelectedPlant(plant);
    setProfileSheetOpen(true);
  };

  if (userLoading || !user) {
    return <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">Loading...</div>;
  }
  
  const getAvatarFallback = (name?: string | null) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };


  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <div className="flex items-center gap-2 font-semibold">
          <Leaf className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-headline tracking-tight text-foreground">LovePlants</h1>
        </div>
        <div className="flex flex-1 items-center justify-end gap-4">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            <UserSearch />
          </div>
          <Link href="/community" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
            Community
          </Link>
          <AddPlantDialog
            open={isAddPlantDialogOpen}
            onOpenChange={setAddPlantDialogOpen}
            onPlantAdded={handleAddPlant}
          >
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Plant
            </Button>
          </AddPlantDialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || 'User'} />
                  <AvatarFallback>{getAvatarFallback(user?.displayName)}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.displayName || 'Welcome'}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={`/profile/${user.uid}`}>
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>My Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-6">
        {plantsLoading && <p>Loading plants...</p>}
        {error && <p className="text-destructive">Error loading plants: {error.message}</p>}
        {!plantsLoading && plants && plants.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {plants.map(plant => (
              <PlantCard 
                key={plant.id} 
                plant={plant} 
                onSelect={() => handleSelectPlant(plant)}
                isFavorite={userProfile?.favoritePlantId === plant.id}
                onSetFavorite={() => handleSetFavorite(plant.id)}
                onWateringDue={handleWateringDue}
                onWater={() => handleWaterPlant(plant)}
              />
            ))}
          </div>
        ) : (
          !plantsLoading && (
            <div className="flex h-[calc(100vh-8rem)] flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
              <div className="flex flex-col items-center gap-2 text-center">
                <h2 className="text-2xl font-headline font-bold tracking-tight">Your garden is empty</h2>
                <p className="text-muted-foreground">
                  Add your first plant to get started.
                </p>
                <Button className="mt-4" onClick={() => setAddPlantDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Plant
                </Button>
              </div>
            </div>
          )
        )}
      </main>
      {selectedPlant && (
        <PlantProfileSheet
          plant={selectedPlant}
          open={isProfileSheetOpen}
          onOpenChange={setProfileSheetOpen}
          onUpdatePlant={handleUpdatePlant}
          onDeletePlant={handleDeletePlant}
        />
      )}
    </div>
  );
}
