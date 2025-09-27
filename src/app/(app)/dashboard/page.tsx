
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  todayPlan,
  recentResources,
  upcomingMeets,
  activityFeed,
} from "@/lib/mock-data";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PlusCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline">Welcome back, {user?.displayName?.split(' ')[0]}!</h1>
        <p className="text-muted-foreground">Here&apos;s a quick overview of your day.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-headline">Today's Plan</CardTitle>
            <CardDescription>
              What you have on your plate for today.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {todayPlan.map((task) => (
                <div key={task.id} className="flex items-center space-x-4 rounded-md p-2 hover:bg-secondary/50 transition-colors">
                  <Checkbox id={`task-${task.id}`} defaultChecked={task.completed} />
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{task.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="font-headline">Activity Feed</CardTitle>
            <CardDescription>Recent actions from your groups.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow space-y-4">
            {activityFeed.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3">
                <Avatar className="h-8 w-8 border">
                  <AvatarImage src={activity.avatar} alt={activity.user} />
                  <AvatarFallback>{activity.user.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="text-sm flex-1">
                  <p>
                    <span className="font-medium">{activity.user}</span> {activity.action}{" "}
                    <Link href="#" className="font-medium text-primary hover:underline">{activity.item}</Link>
                  </p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))}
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
            {recentResources.slice(0, 2).map((resource) => (
              <div key={resource.id} className="flex items-center gap-4 p-2 rounded-md hover:bg-secondary/50 transition-colors">
                <Image
                  alt={resource.title}
                  className="rounded-lg object-cover"
                  height={64}
                  src={`https://picsum.photos/seed/${resource.imageId}/64/64`}
                  data-ai-hint="document abstract"
                  width={64}
                />
                <div className="grid gap-1 text-sm">
                  <p className="font-medium leading-none">{resource.title}</p>
                  <p className="text-muted-foreground">{resource.subject} &middot; by {resource.uploader}</p>
                </div>
              </div>
            ))}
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
            {upcomingMeets.map((meet) => (
              <div key={meet.id} className="flex items-start gap-4 p-2 rounded-md hover:bg-secondary/50 transition-colors">
                <div className="bg-primary/10 p-3 rounded-lg flex flex-col items-center justify-center">
                    <div className="font-bold text-primary text-center">{meet.date.split(' ')[1]}</div>
                    <div className="text-xs text-primary/80 text-center">{meet.date.split(' ')[0].slice(0,3)}</div>
                </div>
                <div className="grid gap-1 text-sm">
                  <p className="font-medium leading-none">{meet.title}</p>
                  <p className="text-muted-foreground">{meet.group} &middot; {meet.members} members</p>
                  <p className="text-xs text-muted-foreground">{meet.date}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
