
'use client';

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plus, MessageSquare, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { redirect } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { useCollection, useMemoFirebase } from '@/firebase';
import { collection, getFirestore, orderBy, query } from "firebase/firestore";
import type { Session } from "@/lib/types";
import DashboardPageWrapper from "@/components/dashboard/dashboard-page-wrapper";
import { navItems } from "@/lib/nav-items";

export default function DashboardPage() {
  const { user, loading: isUserLoading } = useAuth();

  const sessionsQuery = useMemoFirebase(() => {
    if (!user) return null;
    const db = getFirestore();
    return query(collection(db, 'users', user.uid, 'sessions'), orderBy('startTime', 'desc'));
  }, [user]);

  const { data: sessions, isLoading: sessionsLoading } = useCollection<Session>(sessionsQuery);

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
    redirect("/login");
  }

  const studioItems = navItems.filter(item => 
    item.label !== "My Sessions" && item.label !== "Settings" && item.label !== "Business Profile"
  );

  return (
    <DashboardPageWrapper>
      <div className="flex-1 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900/50 dark:via-purple-950/50 dark:to-pink-950/50">
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="container mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold tracking-tight">Welcome, {user?.displayName || 'Creator'}!</h1>
              <p className="text-muted-foreground mt-1">
                This is your creative hub. Select a studio to get started.
              </p>
            </div>

            <div className="mb-12">
              <Card>
                <CardHeader>
                  <CardTitle>Your Studios</CardTitle>
                  <CardDescription>All your content and strategy tools in one place.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {studioItems.map((item) => (
                    <Link href={item.href} key={item.label}>
                      <div className="p-4 rounded-lg border bg-background hover:bg-muted/50 transition-colors flex items-center gap-4 h-full hover:shadow-md">
                        <div className="bg-primary/10 text-primary p-3 rounded-full">
                          <item.icon className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{item.label}</h3>
                        </div>
                      </div>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold tracking-tight">Recent Sessions</h2>
                <Button asChild>
                  <Link href="/dashboard/session/new">
                    <Plus className="-ml-1 mr-2 h-4 w-4" />
                    Start New Session
                  </Link>
                </Button>
              </div>
              {sessionsLoading ? (
                <div className="flex h-48 w-full items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (sessions === null || sessions.length === 0) ? (
                <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 bg-background p-12 text-center">
                  <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No sessions yet</h3>
                  <p className="mb-4 mt-2 text-sm text-muted-foreground">
                    Start a new coaching session to begin your journey.
                  </p>
                  <Button asChild>
                    <Link href="/dashboard/session/new">
                      <Plus className="-ml-1 mr-2 h-4 w-4" />
                      Start New Session
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {sessions.map((session) => (
                    <Link href={`/dashboard/session/${session.id}`} key={session.id}>
                      <Card className="h-full transform transition-all hover:-translate-y-1 hover:shadow-xl">
                        <CardHeader>
                          <CardTitle className="truncate">
                            {session.startTime ? format(session.startTime.toDate(), "MMMM d, yyyy") : 'New Session'}
                          </CardTitle>
                          <CardDescription>
                            {session.messages?.length || 0} messages
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="line-clamp-3 text-sm text-muted-foreground">
                            {session.summary || session.messages?.[0]?.text || "No messages yet."}
                          </p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </DashboardPageWrapper>
  );
}
