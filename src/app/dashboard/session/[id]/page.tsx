
'use client';

import ChatLayout from "@/components/dashboard/chat-layout";
import NewSessionPage from "@/app/dashboard/session/new/page";
import { useAuth } from "@/components/providers/auth-provider";
import { notFound, redirect, useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useDoc, useMemoFirebase } from "@/firebase";
import { doc, getFirestore } from "firebase/firestore";
import type { Session } from "@/lib/types";
import DashboardPageWrapper from "@/components/dashboard/dashboard-page-wrapper";

export default function SessionPage() {
  const params = useParams();
  const { user, loading: authLoading } = useAuth();
  
  const sessionId = Array.isArray(params.id) ? params.id[0] : params.id;

  const sessionRef = useMemoFirebase(() => {
    if (!user || !sessionId || sessionId === 'new') return null;
    const db = getFirestore();
    return doc(db, 'users', user.uid, 'sessions', sessionId);
  }, [user, sessionId]);

  const { data: session, isLoading: sessionLoading } = useDoc<Session>(sessionRef);
  
  if (authLoading) {
    return (
      <DashboardPageWrapper>
        <div className="flex h-full w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </DashboardPageWrapper>
    );
  }
  
  if (!user && !authLoading) {
    redirect('/login');
  }

  // If the user navigates to /new, render the NewSessionPage component.
  if (sessionId === 'new') {
    return <NewSessionPage />;
  }
  
  const isLoading = sessionLoading && session === undefined;

  if (isLoading) {
    return (
      <DashboardPageWrapper>
        <div className="flex h-full w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </DashboardPageWrapper>
    );
  }

  // After loading is complete, if session is still null (and it wasn't a 'new' session), then it's a 404.
  if (!session) {
    return notFound();
  }

  // If we reach here, we have a valid session and user.
  return (
    <DashboardPageWrapper>
      <ChatLayout initialMessages={[]} sessionId={sessionId} />
    </DashboardPageWrapper>
  );
}
