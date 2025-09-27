
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Calendar, Users, Clock, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CreateMeetDialog } from '@/components/create-meet-dialog';
import { useAuth } from '@/hooks/use-auth';
import { getMeets, addMeet } from '@/lib/firebase/firestore';
import type { Meet, MeetFormData, Group } from '@/types';
import { getGroups } from '@/lib/firebase/firestore';

export default function MeetsPage() {
  const { user } = useAuth();
  const [meets, setMeets] = useState<Meet[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);

  useEffect(() => {
    const fetchMeetsAndGroups = async () => {
      if (!user) return;
      setLoading(true);
      const [fetchedMeets, fetchedGroups] = await Promise.all([
          getMeets(),
          getGroups()
      ]);
      setMeets(fetchedMeets);
      setGroups(fetchedGroups.filter(g => g.members.some(m => m.id === user.uid)));
      setLoading(false);
    };

    fetchMeetsAndGroups();
  }, [user]);

  const handleMeetCreated = async (newMeetData: MeetFormData) => {
    if (!user) return;
    
    const selectedGroup = groups.find(g => g.id === newMeetData.groupId);
    if (!selectedGroup) return;

    const newMeet = {
        ...newMeetData,
        groupName: selectedGroup.name,
        members: selectedGroup.members,
        ownerId: user.uid,
    };

    try {
        const meetId = await addMeet(newMeet);
        const displayMeet = {
          ...newMeet,
          id: meetId,
          createdAt: new Date(),
          date: new Date(newMeetData.date),
        };
        setMeets(prev => [displayMeet, ...prev].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    } catch (error) {
        console.error("Failed to create meet:", error);
    }
  };


  return (
    <div className="space-y-6">
       <CreateMeetDialog
        open={isCreateDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onMeetCreated={handleMeetCreated}
        groups={groups}
      />
      <div className="flex items-start md:items-center justify-between flex-col md:flex-row gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Study Meets</h1>
          <p className="text-muted-foreground">
            Organize and schedule your group study sessions.
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} disabled={groups.length === 0}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Schedule a Meet
        </Button>
      </div>
       {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : meets.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground rounded-lg border-2 border-dashed">
          <Calendar className="h-12 w-12 mb-4" />
          <h3 className="font-semibold text-xl mb-2">No meets scheduled yet.</h3>
          <p className="text-sm">
            {groups.length > 0 ? 'Click "Schedule a Meet" to get started.' : 'You need to join or create a group to schedule a meet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {meets.map((meet) => (
            <Card key={meet.id} className="flex flex-col hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="font-headline">{meet.title}</CardTitle>
                <CardDescription>{meet.groupName}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                <div className="flex items-center text-sm text-muted-foreground">
                  <Calendar className="mr-2 h-4 w-4 flex-shrink-0" />
                  <span>{new Date(meet.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="mr-2 h-4 w-4 flex-shrink-0" />
                  <span>{new Date(meet.date).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</span>
                </div>
                <p className="text-sm leading-relaxed pt-2 border-t line-clamp-3">{meet.agenda}</p>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                  <div className="flex items-center -space-x-2">
                      {meet.members.slice(0, 4).map((member) => (
                          <Avatar key={member.id} className="h-8 w-8 border-2 border-card">
                              <AvatarImage src={member.photoURL} />
                              <AvatarFallback>{member.name ? member.name.charAt(0) : 'U'}</AvatarFallback>
                          </Avatar>
                      ))}
                      {meet.members.length > 4 && <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium border-2 border-card">+{meet.members.length - 4}</div>}
                  </div>
                  <Link href={`/meets/${meet.id}`} passHref>
                    <Button variant="outline">View Details</Button>
                  </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
