
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { addResource } from '@/lib/firebase/firestore';
import { uploadFile } from '@/lib/firebase/storage';
import type { Resource, Group } from '@/types';
import { Progress } from '@/components/ui/progress';

const resourceFormSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  groupId: z.string({ required_error: 'Please select a group.' }),
  file: z.any().refine((files) => files?.length == 1, 'A file is required.'),
});

type ResourceFormData = z.infer<typeof resourceFormSchema>;

interface CreateResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onResourceCreated: (resource: Resource) => void;
  groups: Group[];
  defaultGroupId?: string;
}

export function CreateResourceDialog({ open, onOpenChange, onResourceCreated, groups, defaultGroupId }: CreateResourceDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const form = useForm<ResourceFormData>({
    resolver: zodResolver(resourceFormSchema),
    defaultValues: {
      title: '',
      groupId: defaultGroupId || undefined,
      file: undefined,
    },
  });

  useEffect(() => {
    if (defaultGroupId) {
      form.setValue('groupId', defaultGroupId);
    }
  }, [defaultGroupId, form]);
  
  const onSubmit = async (data: ResourceFormData) => {
    if (!user) return;
    setLoading(true);
    setUploadProgress(0);

    const file = data.file[0] as File;
    const selectedGroup = groups.find(g => g.id === data.groupId);
    if (!selectedGroup) return;

    // Optimistic UI: Create a temporary resource and update the UI right away
    const tempId = `temp_${Date.now()}`;
    const tempResource: Resource = {
      id: tempId,
      title: data.title,
      fileURL: '', // No URL yet
      fileType: file.name.split('.').pop()?.toUpperCase() || 'FILE',
      groupId: data.groupId,
      groupName: selectedGroup.name,
      uploaderId: user.uid,
      uploaderName: user.displayName || 'Anonymous',
      createdAt: new Date(),
      status: 'uploading',
    };
    onResourceCreated(tempResource);
    handleOpenChange(false);

    try {
      const filePath = `resources/${data.groupId}/${Date.now()}_${file.name}`;
      
      const fileURL = await uploadFile(file, filePath, (progress) => {
        setUploadProgress(progress); // This progress is in the dialog, but we could pass it up
      });

      const resourceData = {
        title: data.title,
        fileURL,
        fileType: file.name.split('.').pop()?.toUpperCase() || 'FILE',
        groupId: data.groupId,
        groupName: selectedGroup.name,
        uploaderId: user.uid,
        uploaderName: user.displayName || 'Anonymous',
      };

      const resourceId = await addResource(resourceData);
      
      // Update the temporary resource with the final data
      const finalResource: Resource = { ...resourceData, id: resourceId, createdAt: new Date(), status: 'success' };
      onResourceCreated(finalResource); // This will replace the temp one
      
      toast({
        title: 'Resource Uploaded!',
        description: `"${data.title}" has been shared with the ${selectedGroup.name} group.`,
      });

    } catch (error) {
       console.error("Error uploading resource:", error);
       // Update the optimistic resource to show an error
       onResourceCreated({ ...tempResource, status: 'error' });
       toast({
        variant: 'destructive',
        title: 'Error Uploading Resource',
        description: 'There was a problem uploading your resource. Please try again.',
      });
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };
  
  const handleOpenChange = (isOpen: boolean) => {
    if (!loading) {
      onOpenChange(isOpen);
      if (!isOpen) {
        form.reset({
          title: '',
          groupId: defaultGroupId || undefined,
          file: undefined,
        });
        setUploadProgress(0);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Upload a New Resource</DialogTitle>
          <DialogDescription>
            Share a file with one of your study groups.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Chapter 5 Notes" {...field} disabled={loading} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {!defaultGroupId && (
               <FormField
                control={form.control}
                name="groupId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Share with Group</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a group to share with" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {groups.map(group => (
                          <SelectItem key={group.id} value={group.id}>{group.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={form.control}
              name="file"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>File</FormLabel>
                  <FormControl>
                       <Input 
                        type="file" 
                        className="w-full h-10"
                        onChange={(e) => {
                           field.onChange(e.target.files)
                        }}
                        disabled={loading}
                      />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {loading && (
              <div className="space-y-2">
                <Progress value={uploadProgress} />
                <p className="text-sm text-muted-foreground text-center">Uploading... {Math.round(uploadProgress)}%</p>
              </div>
            )}
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading || !form.formState.isValid}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Upload
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
