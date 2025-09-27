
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
import { MoreHorizontal, Upload, MessageCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const resources = [
  { id: 1, title: "Quantum Mechanics Cheatsheet", type: "PDF", subject: "Physics", uploader: "Jane Doe", uploaded: "2024-05-18" },
  { id: 2, title: "Organic Reactions Summary", type: "DOCX", subject: "Chemistry", uploader: "John Smith", uploaded: "2024-05-16" },
  { id: 3, title: "WWII Timeline", type: "PDF", subject: "History", uploader: "Emily White", uploaded: "2024-05-12" },
  { id: 4, title: "Calculus Formulas", type: "PDF", subject: "Mathematics", uploader: "You", uploaded: "2024-05-10" },
  { id: 5, title: "Cell Biology Notes", type: "DOCX", subject: "Biology", uploader: "Chris Green", uploaded: "2024-05-09" },
  { id: 6, title: "Intro to Python Slides", type: "PPTX", subject: "CompSci", uploader: "Alex Ray", uploaded: "2024-05-08" },
];

export default function ResourcesPage() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start md:items-center justify-between flex-col md:flex-row gap-4">
          <div>
            <CardTitle className="font-headline">Shared Resources</CardTitle>
            <CardDescription>
              Find and share study materials with your groups.
            </CardDescription>
          </div>
          <Button>
            <Upload className="mr-2 h-4 w-4" />
            Upload Resource
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead className="hidden sm:table-cell">Type</TableHead>
              <TableHead>Subject</TableHead>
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
                  <Badge variant="secondary">{resource.type}</Badge>
                </TableCell>
                <TableCell>{resource.subject}</TableCell>
                <TableCell className="hidden md:table-cell">{resource.uploader}</TableCell>
                <TableCell className="hidden md:table-cell">{resource.uploaded}</TableCell>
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
                        <DropdownMenuItem>Download</DropdownMenuItem>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
