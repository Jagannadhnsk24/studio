
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Calendar, Users, Clock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const meets = [
  { id: 1, title: "Physics Final Review", group: "Quantum Crew", date: "2024-05-22", time: "1:00 PM", members: ["A", "B", "C", "D"], agenda: "Review chapters 5-8, go over practice exam." },
  { id: 2, title: "History Essay Brainstorm", group: "The Historians", date: "2024-05-25", time: "3:00 PM", members: ["E", "F", "G"], agenda: "Brainstorm topics for the final essay and create outlines." },
  { id: 3, title: "Calculus Problem Set", group: "Mathletes", date: "2024-05-28", time: "5:00 PM", members: ["H", "I"], agenda: "Work through problem set #7 together." },
];

export default function MeetsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-start md:items-center justify-between flex-col md:flex-row gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Study Meets</h1>
          <p className="text-muted-foreground">
            Organize and schedule your group study sessions.
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Schedule a Meet
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {meets.map((meet) => (
          <Card key={meet.id} className="flex flex-col hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="font-headline">{meet.title}</CardTitle>
              <CardDescription>{meet.group}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="mr-2 h-4 w-4 flex-shrink-0" />
                <span>{new Date(meet.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <Clock className="mr-2 h-4 w-4 flex-shrink-0" />
                <span>{meet.time}</span>
              </div>
              <p className="text-sm leading-relaxed pt-2 border-t">{meet.agenda}</p>
            </CardContent>
            <CardFooter className="flex justify-between items-center">
                <div className="flex items-center -space-x-2">
                    {meet.members.slice(0, 4).map((member, index) => (
                        <Avatar key={index} className="h-8 w-8 border-2 border-card">
                            <AvatarImage src={`https://picsum.photos/seed/meet-member-${member}/32/32`} />
                            <AvatarFallback>{member}</AvatarFallback>
                        </Avatar>
                    ))}
                    {meet.members.length > 4 && <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium border-2 border-card">+{meet.members.length - 4}</div>}
                </div>
              <Button variant="outline">View Details</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
