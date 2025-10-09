
'use client';

import { useMemo } from 'react';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useCollection } from '@/firebase/firestore/use-collection';
import { useFirestore } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import type { Plant, UserProfile } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase/auth/use-user';
import { Leaf, Users, MapPin, Star, Edit, AtSign, Flame } from 'lucide-react';
import { PlantCard } from '@/components/plant-card';
import { FollowButton } from '@/components/follow-button';
import { EditProfileDialog } from '@/components/edit-profile-dialog';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { UserSearch } from '@/components/user-search';

export default function ProfilePage() {
  const params = useParams();
  const userId = params.userId as string;
  const { user: currentUser } = useUser();
  const firestore = useFirestore();

  const isOwnProfile = currentUser?.uid === userId;

  const userProfileRef = useMemo(() => {
    if (!firestore || !userId) return null;
    return doc(firestore, 'users', userId);
  }, [firestore, userId]);
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(userProfileRef);
  
  const plantsQuery = useMemo(() => {
    if (!firestore || !userId) return null;
    return collection(firestore, `users/${userId}/plants`);
  }, [firestore, userId]);
  const { data: plants, loading: plantsLoading } = useCollection<Plant>(plantsQuery);

  const followersQuery = useMemo(() => {
      if(!firestore || !userId) return null;
      return collection(firestore, `users/${userId}/followers`);
  }, [firestore, userId]);
  const { data: followers } = useCollection(followersQuery);

  const followingQuery = useMemo(() => {
      if(!firestore || !userId) return null;
      return collection(firestore, `users/${userId}/following`);
  }, [firestore, userId]);
  const { data: following } = useCollection(followingQuery);

  const favoritePlant = useMemo(() => {
    if (!plants || !userProfile?.favoritePlantId) return null;
    return plants.find(p => p.id === userProfile.favoritePlantId) ?? null;
  }, [plants, userProfile?.favoritePlantId]);

  const getAvatarFallback = (name?: string | null) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };

  if (profileLoading || plantsLoading) {
    return <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">Loading profile...</div>;
  }

  if (!userProfile) {
    return <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">User not found.</div>;
  }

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
      </header>
      <main className="flex-1 p-4 md:p-6">
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <Avatar className="h-24 w-24 border-4 border-secondary">
                <AvatarImage src={userProfile.photoURL} alt={userProfile.displayName} />
                <AvatarFallback>{getAvatarFallback(userProfile.displayName)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-3xl font-headline font-bold">{userProfile.displayName}</h1>
                <p className="text-muted-foreground flex items-center justify-center sm:justify-start gap-1">
                  <AtSign className="h-4 w-4" /> {userProfile.username}
                </p>
                {(userProfile.city || userProfile.country) && (
                  <p className="text-muted-foreground flex items-center justify-center sm:justify-start gap-1 mt-1">
                    <MapPin className="h-4 w-4" /> {userProfile.city}{userProfile.city && userProfile.country && ', '}{userProfile.country}
                  </p>
                )}
                <div className="mt-4 flex items-center justify-center sm:justify-start gap-4 text-sm">
                    <div className="flex items-center gap-1">
                        <Leaf className="h-4 w-4 text-primary" />
                        <span>{plants?.length ?? 0} Plants</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Users className="h-4 w-4 text-primary" />
                        <span>{followers?.length ?? 0} Followers</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Users className="h-4 w-4 text-primary" />
                        <span>{following?.length ?? 0} Following</span>
                    </div>
                    {userProfile.careStreak > 0 && (
                        <div className="flex items-center gap-1 font-semibold text-amber-600">
                            <Flame className="h-4 w-4" />
                            <span>{userProfile.careStreak} Day Streak</span>
                        </div>
                    )}
                </div>
              </div>
              <div className="sm:ml-auto">
                {isOwnProfile ? (
                  <EditProfileDialog userProfile={userProfile} />
                ) : (
                  currentUser && <FollowButton followerId={currentUser.uid} followingId={userId} />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="plants" className="w-full">
          <TabsList>
            <TabsTrigger value="plants">Plants</TabsTrigger>
            {favoritePlant && <TabsTrigger value="favorite">Favorite</TabsTrigger>}
          </TabsList>
          <TabsContent value="plants">
            {plants && plants.length > 0 ? (
                 <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-6">
                    {plants.map(plant => (
                        <PlantCard 
                            key={plant.id} 
                            plant={plant} 
                            onSelect={() => {}} 
                            isFavorite={userProfile?.favoritePlantId === plant.id}
                            onSetFavorite={() => {}}
                            onWateringDue={() => {}}
                        />
                    ))}
                </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">{isOwnProfile ? "You haven't" : `${userProfile.displayName} hasn't`} added any plants yet.</p>
              </div>
            )}
          </TabsContent>
          {favoritePlant && (
            <TabsContent value="favorite">
                 <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-6">
                    <PlantCard 
                        plant={favoritePlant} 
                        onSelect={() => {}} 
                        isFavorite={true}
                        onSetFavorite={() => {}}
                        onWateringDue={() => {}}
                    />
                </div>
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  );
}
