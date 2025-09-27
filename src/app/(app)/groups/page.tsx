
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
import { PlusCircle, Users, Settings, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CreateGroupDialog } from '@/components/create-group-dialog';
import { useAuth } from '@/hooks/use-auth';
import { getGroups, addGroup } from '@/lib/firebase/firestore';
import type { Group, GroupFormData } from '@/types';


export default function GroupsPage() {
  const { user } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);

  useEffect(() => {
    const fetchGroups = async () => {
      setLoading(true);
      const fetchedGroups = await getGroups();
      setGroups(fetchedGroups);
      setLoading(false);
    };

    fetchGroups();
  }, []);

  const handleGroupCreated = async (newGroupData: GroupFormData) => {
    if (!user) return;

    const groupMembers = [{
      id: user.uid,
      name: user.displayName || 'Anonymous',
      photoURL: user.photoURL || `https://picsum.photos/seed/${user.uid}/32/32`
    }];
    
    const newGroup = {
        ...newGroupData,
        ownerId: user.uid,
        members: groupMembers,
        memberIds: [user.uid],
    };

    try {
        const groupId = await addGroup(newGroup);
        setGroups(prev => [{...newGroup, id: groupId, createdAt: new Date() }, ...prev]);
    } catch (error) {
        console.error("Failed to create group:", error);
    }
  };


  return (
    <div className="space-y-6">
       <CreateGroupDialog
        open={isCreateDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onGroupCreated={handleGroupCreated}
      />
      <div className="flex items-start md:items-center justify-between flex-col md:flex-row gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Study Groups</h1>
          <p className="text-muted-foreground">
            Collaborate with your peers in dedicated groups.
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Create Group
        </Button>
      </div>

       {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <Card key={group.id} className="flex flex-col hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="font-headline">{group.name}</CardTitle>
                <CardDescription>{group.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                  <div className="flex items-center text-sm">
                      <Users className="mr-2 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                      <span className="text-muted-foreground">{group.members.length} Members</span>
                  </div>
                  <div className="flex items-center -space-x-2">
                      {group.members.slice(0, 5).map((member) => (
                          <Avatar key={member.id} className="h-8 w-8 border-2 border-card">
                              <AvatarImage src={member.photoURL} />
                              <AvatarFallback>{member.name ? member.name.charAt(0) : 'U'}</AvatarFallback>
                          </Avatar>
                      ))}
                      {group.members.length > 5 && <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium border-2 border-card">+{group.members.length - 5}</div>}
                  </div>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                <Link href={`/groups/${group.id}`} passHref>
                  <Button variant="outline">View Group</Button>
                </Link>
                <Button variant="ghost" size="icon">
                    <Settings className="h-5 w-5 text-muted-foreground" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
