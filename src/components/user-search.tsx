'use client';

import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import {
  collection,
  query,
  where,
  getDocs,
  limit,
} from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import type { UserProfile } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { Search, Loader2 } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function UserSearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const firestore = useFirestore();
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (debouncedSearchTerm) {
      setLoading(true);
      setShowResults(true);
      performSearch(debouncedSearchTerm);
    } else {
      setResults([]);
      setLoading(false);
      setShowResults(false);
    }
  }, [debouncedSearchTerm, firestore]);

  const performSearch = (username: string) => {
    if (!firestore) {
      setLoading(false);
      return;
    }
    const usersRef = collection(firestore, 'users');
    const q = query(
      usersRef,
      where('username', '>=', username.toLowerCase()),
      where('username', '<=', username.toLowerCase() + '\uf8ff'),
      limit(10)
    );

    getDocs(q)
        .then((querySnapshot) => {
            const users = querySnapshot.docs.map(doc => doc.data() as UserProfile);
            setResults(users);
        })
        .catch(err => {
            const permissionError = new FirestorePermissionError({
                path: 'users',
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
        })
        .finally(() => {
            setLoading(false);
        });
  };

  const getAvatarFallback = (name?: string | null) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };

  return (
    <div className="relative w-full max-w-md" ref={searchRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search users..."
          className="pl-9"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => setShowResults(true)}
        />
        {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />}
      </div>
      {showResults && (
        <div className="absolute top-full mt-2 w-full rounded-md border bg-card shadow-lg z-20">
          {results.length > 0 ? (
            <ul className="py-1">
              {results.map((user) => (
                <li key={user.uid}>
                  <Link
                    href={`/profile/${user.uid}`}
                    className="flex items-center gap-3 px-3 py-2 hover:bg-accent"
                    onClick={() => setShowResults(false)}
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.photoURL} alt={user.displayName} />
                      <AvatarFallback>{getAvatarFallback(user.displayName)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-sm">{user.displayName}</p>
                      <p className="text-xs text-muted-foreground">@{user.username}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            !loading && debouncedSearchTerm && <p className="p-4 text-sm text-center text-muted-foreground">No users found.</p>
          )}
        </div>
      )}
    </div>
  );
}
