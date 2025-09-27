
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
import { MoreHorizontal, Upload, MessageCircle, Download, Loader2, RefreshCw, AlertCircle } from "lucide-react";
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
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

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
        const parsedResources: Resource[] = JSON.parse(cachedResources).map((r: any) => ({...r, createdAt: new Date(r.createdAt)}));
        setResources(parsedResources.filter(r => r.status !== 'uploading')); // Don't show 'uploading' on reload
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

        setResources(currentResources => {
          const newResources = [...fetchedResources];
          const currentOptimistic = currentResources.filter(r => r.id.startsWith('temp_'));
          
          currentOptimistic.forEach(opt => {
            if (!newResources.some(res => res.title === opt.title && res.groupName === opt.groupName)) {
              newResources.unshift(opt);
            }
          });

          return newResources;
        });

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
      const existingIndex = prev.findIndex(r => r.id === newResource.id || (r.id.startsWith('temp_') && newResource.id !== r.id && r.title === newResource.title));
      let newResources;

      if (existingIndex !== -1) {
        // Replace temporary or existing resource
        newResources = [...prev];
        newResources[existingIndex] = newResource;
      } else {
        // Add new resource
        newResources = [newResource, ...prev];
      }
      
      if (user) {
         try {
          // Update local storage without the status property
          const storableResources = newResources
            .filter(r => !r.id.startsWith('temp_'))
            .map(({status, ...rest}) => rest);
          localStorage.setItem(`resources_${user.uid}`, JSON.stringify(storableResources));
        } catch (storageError) {
          console.error("Failed to save resources to local storage", storageError);
        }
      }
      return newResources;
    });
  };

  return (
    <TooltipProvider>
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
                  <TableRow key={resource.id} className={cn({'opacity-50': resource.status === 'uploading' || resource.status === 'error'})}>
                    <TableCell className="font-medium flex items-center gap-2">
                       {resource.status === 'uploading' && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground"/>}
                       {resource.status === 'error' && (
                          <Tooltip>
                            <TooltipTrigger>
                              <AlertCircle className="h-4 w-4 text-destructive"/>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Upload failed. Please try again.</p>
                            </TooltipContent>
                          </Tooltip>
                       )}
                      {resource.title}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="secondary">{resource.fileType}</Badge>
                    </TableCell>
                    <TableCell>{resource.groupName}</TableCell>
                    <TableCell className="hidden md:table-cell">{resource.uploaderName}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {resource.id.startsWith('temp_') ? 'Just now' : resource.createdAt.toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                         {resource.status === 'error' && (
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {/* TODO: Implement retry */}}>
                            <RefreshCw className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8" disabled={!!resource.status}>
                          <MessageCircle className="h-4 w-4 text-muted-foreground" />
                          <span className="sr-only">Comments</span>
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost" className="h-8 w-8" disabled={!!resource.status}>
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
    </TooltipProvider>
  );
}
