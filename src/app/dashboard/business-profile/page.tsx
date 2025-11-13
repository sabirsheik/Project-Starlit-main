
'use client';

import { useMemo } from 'react';
import BusinessProfileForm from "@/components/dashboard/business-profile/business-profile-form";
import { useAuth } from "@/components/providers/auth-provider";
import type { BusinessProfile as BusinessProfileType } from "@/lib/types";
import { Loader2 } from 'lucide-react';
import { useDoc, useMemoFirebase } from '@/firebase';
import { doc, getFirestore } from 'firebase/firestore';
import DashboardPageWrapper from '@/components/dashboard/dashboard-page-wrapper';
import { redirect } from 'next/navigation';

export default function BusinessProfilePage() {
  const { user, loading: isUserLoading } = useAuth();

  const businessProfileRef = useMemoFirebase(() => {
    if (!user) return null;
    const db = getFirestore();
    return doc(db, 'businessProfiles', user.uid);
  }, [user]);

  const { data: businessProfile, isLoading: profileLoading } = useDoc<BusinessProfileType>(businessProfileRef);
  
  if (isUserLoading) {
    return (
      <DashboardPageWrapper>
        <div className="flex h-full w-full items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardPageWrapper>
    );
  }

  if (!user && !isUserLoading) {
    redirect('/login');
  }

  const isLoading = profileLoading && businessProfile === undefined;

  return (
    <DashboardPageWrapper>
      <div
        className="flex-1 bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 dark:from-gray-900/50 dark:via-purple-950/50 dark:to-pink-950/50"
      >
        <div className="container mx-auto p-4 md:p-6 lg:p-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight">Describe Your Business</h2>
            <p className="text-muted-foreground mt-1">
              Help the AI understand your business to get personalized offers, content, and strategies during your chat sessions.
            </p>
          </div>

          {isLoading ? (
            <div className="flex h-96 w-full items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <BusinessProfileForm initialProfile={businessProfile || null} />
          )}
        </div>
      </div>
    </DashboardPageWrapper>
  );
}
