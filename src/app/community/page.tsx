
'use client';

import { useMemo, useState } from 'react';
import { useCollection } from '@/firebase/firestore/use-collection';
import { useFirestore } from '@/firebase';
import { collection, collectionGroup, query, orderBy, getDocs, doc, getDoc } from 'firebase/firestore';
import type { Plant, UserProfile } from '@/lib/types';
import { PlantCard } from '@/components/plant-card';
import { Leaf } from 'lucide-react';
import Link from 'next/link';
import { UserSearch } from '@/components/user-search';
import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type PlantWithUser = Plant & { owner?: UserProfile };

export default function CommunityPage() {
  const firestore = useFirestore();
  const [plants, setPlants] = useState<PlantWithUser[]>([]);
  const [loading, setLoading] = useState(true);

  const plantsQuery = useMemo(() => {
    if (!firestore) return null;
    // Query the 'plants' collection group
    return query(collectionGroup(firestore, 'plants'), orderBy('ownedSince', 'desc'));
  }, [firestore]);

  useEffect(() => {
    if (!plantsQuery || !firestore) return;

    const fetchPlantsAndOwners = async () => {
      setLoading(true);
      getDocs(plantsQuery).then(async (querySnapshot) => {
        const plantsData = querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Plant[];

        // Fetch owner for each plant
        const plantsWithOwners = await Promise.all(
          plantsData.map(async (plant) => {
            if (!firestore) return plant;
            const userDocRef = doc(firestore, 'users', plant.userId);
            const userDocSnap = await getDoc(userDocRef);
            if (userDocSnap.exists()) {
              return { ...plant, owner: userDocSnap.data() as UserProfile };
            }
            return plant;
          })
        );
        
        setPlants(plantsWithOwners);
        setLoading(false);
      }).catch(error => {
        const permissionError = new FirestorePermissionError({
          path: 'plants', // path for a collection group query
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        setLoading(false);
      });
    };

    fetchPlantsAndOwners();
  }, [plantsQuery, firestore]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Leaf className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-headline tracking-tight text-foreground">LovePlants</h1>
        </Link>
        <div className="ml-auto w-full max-w-sm">
            <UserSearch />
        </div>
        <Link href="/community" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
            Community
        </Link>
      </header>
      <main className="flex-1 p-4 md:p-6">
        <div className="mb-6">
            <h1 className="text-3xl font-headline font-bold">Community Garden</h1>
            <p className="text-muted-foreground">See what others in the community are growing.</p>
        </div>

        {loading && <p>Loading community garden...</p>}
        
        {!loading && plants.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {plants.map(plant => (
              <PlantCard 
                key={plant.id} 
                plant={plant} 
                onSelect={() => {}} // Selecting might not be applicable here, or could link to profile
                isFavorite={false} // Cannot be a favorite in this context
                onSetFavorite={() => {}}
                onWateringDue={() => {}} // No watering reminders in community view
                owner={plant.owner}
              />
            ))}
          </div>
        ) : (
          !loading && (
            <div className="flex h-[calc(100vh-12rem)] flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
              <div className="flex flex-col items-center gap-1 text-center">
                <h2 className="text-2xl font-bold tracking-tight">The garden is quiet</h2>
                <p className="text-sm text-muted-foreground">
                  No plants have been shared by the community yet.
                </p>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}
