
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { getGroupById, getResourcesForGroup } from '@/lib/firebase/firestore';
import type { Group, Resource } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Loader2, Users, FileText, PlusCircle, Settings, Upload } from 'lucide-react';
import Link from 'next/link';
import { CreateResourceDialog } from '@/components/create-resource-dialog';

export default function GroupDetailsPage() {
  const params = useParams();
  const groupId = params.groupId as string;

  const [group, setGroup] = useState<Group | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);

  useEffect(() => {
    if (!groupId) return;

    const fetchGroupData = async () => {
      setLoading(true);
      try {
        const [groupData, resourcesData] = await Promise.all([
          getGroupById(groupId),
          getResourcesForGroup(groupId),
        ]);
        setGroup(groupData);
        setResources(resourcesData);
      } catch (error) {
        console.error("Failed to fetch group data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchGroupData();
  }, [groupId]);
  
  const handleResourceCreated = (newResource: Resource) => {
    setResources(prev => [newResource, ...prev]);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-10rem)]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold">Group not found</h2>
        <p className="text-muted-foreground">The group you are looking for does not exist.</p>
        <Link href="/groups" className="mt-4 inline-block">
            <Button>Back to Groups</Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <CreateResourceDialog
        open={isCreateDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onResourceCreated={handleResourceCreated}
        groups={[group]}
        defaultGroupId={group.id}
      />
      <div className="space-y-6">
        <div className="flex items-start justify-between flex-col md:flex-row gap-4">
          <div>
              <h1 className="text-3xl font-bold font-headline">{group.name}</h1>
              <p className="text-muted-foreground max-w-xl">{group.description}</p>
          </div>
          <div className="flex items-center gap-2">
              <Button variant="outline"><PlusCircle className="mr-2 h-4 w-4"/> Invite</Button>
              <Button variant="ghost" size="icon"><Settings className="h-5 w-5"/></Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
              <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="font-headline">Shared Resources</CardTitle>
                      <CardDescription>Files and materials shared within the group.</CardDescription>
                    </div>
                    <Button onClick={() => setCreateDialogOpen(true)}>
                      <Upload className="mr-2 h-4 w-4"/> Upload
                    </Button>
                  </CardHeader>
                  <CardContent>
                      {resources.length > 0 ? (
                          <Table>
                              <TableHeader>
                                  <TableRow>
                                      <TableHead>Title</TableHead>
                                      <TableHead>Type</TableHead>
                                      <TableHead>Uploader</TableHead>
                                      <TableHead className="text-right">Actions</TableHead>
                                  </TableRow>
                              </TableHeader>
                              <TableBody>
                                  {resources.map(resource => (
                                      <TableRow key={resource.id}>
                                          <TableCell className="font-medium">{resource.title}</TableCell>
                                          <TableCell><Badge variant="secondary">{resource.fileType}</Badge></TableCell>
                                          <TableCell>{resource.uploaderName}</TableCell>
                                          <TableCell className="text-right">
                                              <a href={resource.fileURL} target="_blank" rel="noopener noreferrer">
                                                  <Button variant="ghost" size="icon">
                                                      <Download className="h-4 w-4"/>
                                                  </Button>
                                              </a>
                                          </TableCell>
                                      </TableRow>
                                  ))}
                              </TableBody>
                          </Table>
                      ) : (
                          <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">
                             <FileText className="h-8 w-8 mb-2" />
                             <p>No resources have been shared in this group yet.</p>
                             <Button size="sm" className="mt-4" onClick={() => setCreateDialogOpen(true)}>Upload First Resource</Button>
                          </div>
                      )}
                  </CardContent>
              </Card>
          </div>
          <div>
              <Card>
                  <CardHeader>
                      <CardTitle className="font-headline flex items-center gap-2"><Users className="h-5 w-5"/> Members</CardTitle>
                      <CardDescription>{group.members.length} members in this group.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                      {group.members.map(member => (
                          <div key={member.id} className="flex items-center gap-3">
                              <Avatar className="h-9 w-9">
                                  <AvatarImage src={member.photoURL} alt={member.name} />
                                  <AvatarFallback>{member.name ? member.name.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
                              </Avatar>
                              <div>
                                  <p className="text-sm font-medium">{member.name}</p>
                              </div>
                          </div>
                      ))}
                  </CardContent>
              </Card>
          </div>
        </div>
      </div>
    </>
  )
}
