
'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Users, Settings } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CreateGroupDialog } from '@/components/create-group-dialog';
import { useAuth } from '@/hooks/use-auth';


const initialGroups = [
  { id: '1', name: "Quantum Crew", description: "Dedicated to mastering quantum physics.", members: [{id: '1', name: 'Alex', photoURL: 'https://picsum.photos/seed/avatar1/32/32'}, {id: '2', name: 'Beth', photoURL: 'https://picsum.photos/seed/avatar2/32/32'}, {id: '3', name: 'Charlie', photoURL: 'https://picsum.photos/seed/avatar3/32/32'}] },
  { id: '2', name: "The Historians", description: "Exploring the annals of world history.", members: [{id: '4', name: 'Diana', photoURL: 'https://picsum.photos/seed/avatar4/32/32'}, {id: '5', name: 'Evan', photoURL: 'https://picsum.photos/seed/avatar5/32/32'}] },
  { id: '3', name: "Mathletes", description: "Solving complex problems and theorems.", members: [{id: '6', name: 'Frank', photoURL: 'https://picsum.photos/seed/avatar6/32/32'}, {id: '7', name: 'Grace', photoURL: 'https://picsum.photos/seed/avatar7/32/32'}, {id: '8', name: 'Henry', photoURL: 'https://picsum.photos/seed/avatar8/32/32'}, {id: '9', name: 'Ivy', photoURL: 'https://picsum.photos/seed/avatar9/32/32'}] },
];


export default function GroupsPage() {
  const { user } = useAuth();
  const [groups, setGroups] = useState(initialGroups);
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);

  const handleGroupCreated = (newGroupData: any) => {
    const newGroup = {
        id: (groups.length + 2).toString(),
        ...newGroupData,
        members: [{ id: user!.uid, name: user!.displayName, photoURL: user!.photoURL || `https://picsum.photos/seed/${user!.uid}/32/32` }]
    };
    setGroups(prev => [...prev, newGroup]);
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
              <Button variant="outline">View Group</Button>
              <Button variant="ghost" size="icon">
                  <Settings className="h-5 w-5 text-muted-foreground" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
