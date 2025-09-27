
'use client';

import { useState } from 'react';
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
import { Loader2, FileUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { addResource } from '@/lib/firebase/firestore';
import { uploadFile } from '@/lib/firebase/storage';
import type { Resource, ResourceFormData, Group } from '@/types';

const resourceFormSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  groupId: z.string({ required_error: 'Please select a group.' }),
  file: z.instanceof(File).refine(file => file.size > 0, 'A file is required.'),
});

interface CreateResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onResourceCreated: (resource: Resource) => void;
  groups: Group[];
}

export function CreateResourceDialog({ open, onOpenChange, onResourceCreated, groups }: CreateResourceDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof resourceFormSchema>>({
    resolver: zodResolver(resourceFormSchema),
    defaultValues: {
      title: '',
    },
  });

  const onSubmit = async (data: z.infer<typeof resourceFormSchema>) => {
    if (!user) return;
    setLoading(true);

    try {
      const filePath = `resources/${data.groupId}/${Date.now()}_${data.file.name}`;
      const fileURL = await uploadFile(data.file, filePath);
      
      const selectedGroup = groups.find(g => g.id === data.groupId);
      if (!selectedGroup) throw new Error("Selected group not found");

      const resourceData = {
        title: data.title,
        fileURL,
        fileType: data.file.name.split('.').pop()?.toUpperCase() || 'FILE',
        groupId: data.groupId,
        groupName: selectedGroup.name,
        uploaderId: user.uid,
        uploaderName: user.displayName || 'Anonymous',
      };

      const resourceId = await addResource(resourceData);
      
      onResourceCreated({ ...resourceData, id: resourceId, createdAt: new Date() });
      
      onOpenChange(false);
      form.reset();
      toast({
        title: 'Resource Uploaded!',
        description: `"${data.title}" has been shared with the ${selectedGroup.name} group.`,
      });

    } catch (error) {
       console.error("Error uploading resource:", error);
       toast({
        variant: 'destructive',
        title: 'Error Uploading Resource',
        description: 'There was a problem uploading your resource. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!loading) {
        onOpenChange(isOpen);
        if(!isOpen) form.reset();
      }
    }}>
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
                    <Input placeholder="e.g., Chapter 5 Notes" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="groupId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Share with Group</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value}>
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
            <FormField
              control={form.control}
              name="file"
              render={({ field: { onChange, value, ...rest } }) => (
                <FormItem>
                  <FormLabel>File</FormLabel>
                  <FormControl>
                    <div className="relative">
                       <Input 
                        type="file" 
                        className="w-full h-full absolute inset-0 opacity-0 cursor-pointer"
                        onChange={(e) => onChange(e.target.files?.[0])} 
                        {...rest}
                      />
                      <Button type="button" variant="outline" className="w-full pointer-events-none">
                        <FileUp className="mr-2 h-4 w-4" />
                        <span>{value?.name || "Select a file"}</span>
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Upload
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

