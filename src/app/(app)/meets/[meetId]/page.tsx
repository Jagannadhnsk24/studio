
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getMeetById } from '@/lib/firebase/firestore';
import type { Meet } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Users, Calendar, Clock, ArrowLeft, Video, Link as LinkIcon } from 'lucide-react';
import Link from 'next/link';

export default function MeetDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const meetId = params.meetId as string;

  const [meet, setMeet] = useState<Meet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!meetId) return;

    const fetchMeetData = async () => {
      setLoading(true);
      try {
        const meetData = await getMeetById(meetId);
        setMeet(meetData);
      } catch (error) {
        console.error("Failed to fetch meet data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMeetData();
  }, [meetId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-10rem)]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!meet) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold">Meet not found</h2>
        <p className="text-muted-foreground">The study meet you are looking for does not exist.</p>
        <Link href="/meets" className="mt-4 inline-block">
            <Button>Back to Meets</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
       <div>
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4"/> Back to Meets
        </Button>
        <div className="flex items-start justify-between flex-col md:flex-row gap-4">
            <div>
                <h1 className="text-3xl font-bold font-headline">{meet.title}</h1>
                <p className="text-muted-foreground">{meet.groupName}</p>
            </div>
            {meet.meetUrl && (
                <Button asChild size="lg">
                    <a href={meet.meetUrl} target="_blank" rel="noopener noreferrer">
                        <Video className="mr-2 h-5 w-5"/> Launch Meet
                    </a>
                </Button>
            )}
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Agenda</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="whitespace-pre-wrap">{meet.agenda}</p>
                </CardContent>
            </Card>
             {meet.meetUrl && (
              <Card>
                  <CardHeader>
                      <CardTitle className="font-headline flex items-center gap-2"><LinkIcon className="h-5 w-5"/> Meeting Link</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <a href={meet.meetUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">
                          {meet.meetUrl}
                      </a>
                  </CardContent>
              </Card>
            )}
        </div>
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center text-sm">
                        <Calendar className="mr-3 h-5 w-5 text-muted-foreground" />
                        <div>
                            <p className="font-medium">Date</p>
                            <p className="text-muted-foreground">{new Date(meet.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                    </div>
                     <div className="flex items-center text-sm">
                        <Clock className="mr-3 h-5 w-5 text-muted-foreground" />
                        <div>
                            <p className="font-medium">Time</p>
                            <p className="text-muted-foreground">{new Date(meet.date).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2"><Users className="h-5 w-5"/> Attendees</CardTitle>
                    <CardDescription>{meet.members.length} members invited.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {meet.members.map(member => (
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
  )
}
