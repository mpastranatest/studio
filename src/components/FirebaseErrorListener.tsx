'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';
import { getAuth } from 'firebase/auth';

function buildDebugMessage(error: FirestorePermissionError) {
    const auth = getAuth();
    const currentUser = auth.currentUser;

    const debugInfo = {
        auth: currentUser ? {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName,
            token: { /* Omitted for brevity */ }
        } : null,
        ...error.context
    };

    return `Firestore Permission Denied. 
Check your security rules. 
Request context:
${JSON.stringify(debugInfo, null, 2)}`;
}


export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handler = (error: FirestorePermissionError) => {
      console.error(buildDebugMessage(error));

      toast({
        variant: 'destructive',
        title: 'Permission Denied',
        description: 'You do not have permission to perform this action.',
        duration: 5000,
      });
    };

    errorEmitter.on('permission-error', handler);

    return () => {
      errorEmitter.off('permission-error', handler);
    };
  }, [toast]);

  return null;
}
