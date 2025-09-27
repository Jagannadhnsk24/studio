
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PlusCircle, Calendar, Upload, Loader2, Clock, BookOpen, Users } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { getMeets, getResourcesForUser, getGroupsForUser } from '@/lib/firebase/firestore';
import type { Meet, Resource, Group } from '@/types';

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [recentResources, setRecentResources] = useState<Resource[]>([]);
  const [upcomingMeets, setUpcomingMeets] = useState<Meet[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [allResources, setAllResources] = useState<Resource[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const [meets, resources, userGroups] = await Promise.all([
          getMeets(),
          getResourcesForUser(user.uid),
          getGroupsForUser(user.uid)
        ]);
        const now = new Date();
        setUpcomingMeets(meets.filter(m => new Date(m.date) > now).slice(0, 2));
        setRecentResources(resources.slice(0, 2));
        setAllResources(resources);
        setGroups(userGroups);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline">Welcome back, {user?.displayName?.split(' ')[0]}!</h1>
        <p className="text-muted-foreground">Here&apos;s a quick overview of what&apos;s happening.</p>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                      <CardTitle className="text-sm font-medium">Total Study Hours</CardTitle>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">42.5</div>
                      <p className="text-xs text-muted-foreground">Estimated from your study meets</p>
                  </CardContent>
              </Card>
              <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                      <CardTitle className="text-sm font-medium">Resources Shared</CardTitle>
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">{allResources.length}</div>
                      <p className="text-xs text-muted-foreground">Files you have uploaded</p>
                  </CardContent>
              </Card>
              <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                      <CardTitle className="text-sm font-medium">Active Groups</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">{groups.length}</div>
                      <p className="text-xs text-muted-foreground">Groups you are a member of</p>
                  </CardContent>
              </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <div>
                          <CardTitle className="font-headline text-lg">Recent Resources</CardTitle>
                          <CardDescription>
                              Catch up on shared materials.
                          </CardDescription>
                      </div>
                      <Link href="/resources">
                          <Button variant="outline" size="sm">View all <ArrowRight className="ml-2 h-4 w-4" /></Button>
                      </Link>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                      {recentResources.length > 0 ? recentResources.map((resource) => (
                      <div key={resource.id} className="flex items-center gap-4 p-2 rounded-md hover:bg-secondary/50 transition-colors">
                          <Image
                              alt={resource.title}
                              className="rounded-lg object-cover"
                              height={64}
                              src={`https://picsum.photos/seed/${resource.id}/64/64`}
                              data-ai-hint="document abstract"
                              width={64}
                          />
                          <div className="grid gap-1 text-sm">
                          <p className="font-medium leading-none">{resource.title}</p>
                          <p className="text-muted-foreground">{resource.groupName} &middot; by {resource.uploaderName}</p>
                          </div>
                      </div>
                      )) : (
                          <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-8">
                              <Upload className="h-8 w-8 mb-2" />
                              <p className="text-sm">No resources found yet.</p>
                               <Link href="/resources" className="mt-2">
                                  <Button size="sm">Share a Resource</Button>
                              </Link>
                          </div>
                      )}
                  </CardContent>
              </Card>

              <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <div>
                          <CardTitle className="font-headline text-lg">Upcoming Study Meets</CardTitle>
                          <CardDescription>
                              Don't miss your next session.
                          </CardDescription>
                      </div>
                      <Link href="/meets">
                          <Button variant="default" size="sm">Schedule <PlusCircle className="ml-2 h-4 w-4" /></Button>
                      </Link>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                      {upcomingMeets.length > 0 ? upcomingMeets.map((meet) => (
                      <div key={meet.id} className="flex items-start gap-4 p-2 rounded-md hover:bg-secondary/50 transition-colors">
                          <div className="bg-primary/10 p-3 rounded-lg flex flex-col items-center justify-center">
                              <div className="font-bold text-primary text-center">{new Date(meet.date).toLocaleDateString(undefined, { day: 'numeric' })}</div>
                              <div className="text-xs text-primary/80 text-center">{new Date(meet.date).toLocaleDateString(undefined, { month: 'short' })}</div>
                          </div>
                          <div className="grid gap-1 text-sm">
                          <p className="font-medium leading-none">{meet.title}</p>
                          <p className="text-muted-foreground">{meet.groupName} &middot; {meet.members.length} members</p>
                          <p className="text-xs text-muted-foreground">{new Date(meet.date).toLocaleString(undefined, { weekday: 'long', hour: 'numeric', minute: '2-digit' })}</p>
                          </div>
                      </div>
                      )) : (
                          <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-8">
                              <Calendar className="h-8 w-8 mb-2" />
                              <p className="text-sm">No upcoming meets.</p>
                              <Link href="/meets" className="mt-2">
                                  <Button size="sm">Schedule a Meet</Button>
                              </Link>
                          </div>
                      )}
                  </CardContent>
              </Card>
          </div>
        </>
      )}
    </div>
  );
}

    