'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from './ui/button';
import { useFirestore } from '@/firebase';
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { useUser } from '@/firebase/auth/use-user';
import { Loader2 } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface FollowButtonProps {
  followerId: string;
  followingId: string;
}

export function FollowButton({ followerId, followingId }: FollowButtonProps) {
  const firestore = useFirestore();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  const followRef = useMemo(() => {
    if (!firestore) return null;
    return doc(firestore, `users/${followingId}/followers/${followerId}`);
  }, [firestore, followingId, followerId]);
  
  const followingRef = useMemo(() => {
    if (!firestore) return null;
    return doc(firestore, `users/${followerId}/following/${followingId}`);
  }, [firestore, followerId, followingId]);

  useEffect(() => {
    if (!followRef) return;
    const checkFollow = async () => {
      try {
        const docSnap = await getDoc(followRef);
        setIsFollowing(docSnap.exists());
      } catch (error) {
        console.error("Error checking follow status:", error);
      } finally {
        setLoading(false);
      }
    };
    checkFollow();
  }, [followRef]);

  const handleFollow = () => {
    if (!followRef || !followingRef) return;
    setLoading(true);

    const followData = { followerId, followingId, timestamp: serverTimestamp() };
    setDoc(followRef, followData)
      .then(() => setDoc(followingRef, { followingId, followerId, timestamp: serverTimestamp() }))
      .then(() => {
        setIsFollowing(true);
        setLoading(false);
      })
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: followRef.path,
          operation: 'create',
          requestResourceData: followData,
        });
        errorEmitter.emit('permission-error', permissionError);
        setLoading(false);
      });
  };

  const handleUnfollow = () => {
    if (!followRef || !followingRef) return;
    setLoading(true);
    deleteDoc(followRef)
      .then(() => deleteDoc(followingRef))
      .then(() => {
        setIsFollowing(false);
        setLoading(false);
      })
      .catch(async (serverError) => {
         const permissionError = new FirestorePermissionError({
          path: followRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        setLoading(false);
      });
  };

  if (loading) {
    return <Button disabled><Loader2 className="animate-spin" /></Button>;
  }

  if (isFollowing) {
    return <Button onClick={handleUnfollow} variant="outline">Unfollow</Button>;
  }

  return <Button onClick={handleFollow}>Follow</Button>;
}
