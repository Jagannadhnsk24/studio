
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Upload, MessageCircle, Download, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from '@/hooks/use-auth';
import type { Resource, Group } from '@/types';
import { getResourcesForUser, getGroupsForUser } from '@/lib/firebase/firestore';
import { CreateResourceDialog } from '@/components/create-resource-dialog';

export default function ResourcesPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    // Load from local storage first
    try {
      const cachedResources = localStorage.getItem(`resources_${user.uid}`);
      if (cachedResources) {
        // We need to parse dates since they are stored as strings
        const parsedResources: Resource[] = JSON.parse(cachedResources).map((r: any) => ({...r, createdAt: new Date(r.createdAt)}));
        setResources(parsedResources);
      }
    } catch (error) {
      console.error("Failed to load resources from local storage", error);
    }


    const fetchResourcesAndGroups = async () => {
      setLoading(true);
      try {
        const [fetchedResources, fetchedGroups] = await Promise.all([
          getResourcesForUser(user.uid),
          getGroupsForUser(user.uid)
        ]);
        setResources(fetchedResources);
        setGroups(fetchedGroups.filter(g => g.members.some(m => m.id === user.uid)));

        // Save to local storage
        try {
          localStorage.setItem(`resources_${user.uid}`, JSON.stringify(fetchedResources));
        } catch (storageError) {
          console.error("Failed to save resources to local storage", storageError);
        }

      } catch(error) {
          console.error("Failed to fetch data:", error);
      }
      finally {
        setLoading(false);
      }
    };

    fetchResourcesAndGroups();
  }, [user]);

  const handleResourceCreated = (newResource: Resource) => {
    setResources(prev => {
      const newResources = [newResource, ...prev];
       if (user) {
         try {
          localStorage.setItem(`resources_${user.uid}`, JSON.stringify(newResources));
        } catch (storageError) {
          console.error("Failed to save resources to local storage", storageError);
        }
       }
      return newResources;
    });
  };

  return (
    <Card>
       <CreateResourceDialog
        open={isCreateDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onResourceCreated={handleResourceCreated}
        groups={groups}
      />
      <CardHeader>
        <div className="flex items-start md:items-center justify-between flex-col md:flex-row gap-4">
          <div>
            <CardTitle className="font-headline">Shared Resources</CardTitle>
            <CardDescription>
              Find and share study materials with your groups.
            </CardDescription>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)} disabled={groups.length === 0}>
            <Upload className="mr-2 h-4 w-4" />
            Upload Resource
          </Button>
        </div>
      </CardHeader>
      <CardContent>
         {loading && resources.length === 0 ? (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        ) : !loading && resources.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground rounded-lg border-2 border-dashed">
                <Upload className="h-12 w-12 mb-4" />
                <h3 className="font-semibold text-xl mb-2">No resources shared yet.</h3>
                <p className="text-sm">
                    {groups.length > 0 ? 'Click "Upload Resource" to share a file.' : 'You need to join or create a group to share resources.'}
                </p>
            </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead className="hidden sm:table-cell">Type</TableHead>
                <TableHead>Group</TableHead>
                <TableHead className="hidden md:table-cell">Uploader</TableHead>
                <TableHead className="hidden md:table-cell">Uploaded</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {resources.map((resource) => (
                <TableRow key={resource.id}>
                  <TableCell className="font-medium">{resource.title}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant="secondary">{resource.fileType}</Badge>
                  </TableCell>
                  <TableCell>{resource.groupName}</TableCell>
                  <TableCell className="hidden md:table-cell">{resource.uploaderName}</TableCell>
                  <TableCell className="hidden md:table-cell">{resource.createdAt.toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MessageCircle className="h-4 w-4 text-muted-foreground" />
                        <span className="sr-only">Comments</span>
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <a href={resource.fileURL} target="_blank" rel="noopener noreferrer" className="flex items-center">
                              <Download className="mr-2 h-4 w-4"/> Download
                            </a>
                          </DropdownMenuItem>
                          {resource.uploaderId === user?.uid && (
                            <>
                              <DropdownMenuItem>Edit</DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
