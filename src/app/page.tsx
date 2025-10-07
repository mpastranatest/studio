'use client';

import { useState } from 'react';
import { Leaf, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AddPlantDialog } from '@/components/add-plant-dialog';
import { PlantCard } from '@/components/plant-card';
import type { Plant } from '@/lib/types';
import { initialPlants } from '@/lib/initial-plants';
import { PlantProfileSheet } from '@/components/plant-profile-sheet';

export default function Home() {
  const [plants, setPlants] = useState<Plant[]>(initialPlants);
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [isAddPlantDialogOpen, setAddPlantDialogOpen] = useState(false);
  const [isProfileSheetOpen, setProfileSheetOpen] = useState(false);

  const handleAddPlant = (newPlant: Omit<Plant, 'id' | 'nextWatering'>) => {
    const plant: Plant = {
      ...newPlant,
      id: Date.now().toString(),
      nextWatering: new Date(), // Set to today, user can adjust
    };
    setPlants(prevPlants => [plant, ...prevPlants]);
  };

  const handleUpdatePlant = (updatedPlant: Plant) => {
    setPlants(prevPlants =>
      prevPlants.map(p => (p.id === updatedPlant.id ? updatedPlant : p))
    );
    setSelectedPlant(updatedPlant);
  };

  const handleSelectPlant = (plant: Plant) => {
    setSelectedPlant(plant);
    setProfileSheetOpen(true);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <div className="flex items-center gap-2 font-semibold">
          <Leaf className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-headline tracking-tight text-foreground">LovePlants</h1>
        </div>
        <div className="ml-auto">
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
        </div>
      </header>
      <main className="flex-1 p-4 md:p-6">
        {plants.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {plants.map(plant => (
              <PlantCard key={plant.id} plant={plant} onSelect={() => handleSelectPlant(plant)} />
            ))}
          </div>
        ) : (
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
        )}
      </main>
      {selectedPlant && (
        <PlantProfileSheet
          plant={selectedPlant}
          open={isProfileSheetOpen}
          onOpenChange={setProfileSheetOpen}
          onUpdatePlant={handleUpdatePlant}
        />
      )}
    </div>
  );
}
