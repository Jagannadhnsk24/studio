export const todayPlan = [
  { id: 1, time: "10:00 AM", title: "Review Chemistry notes for exam", completed: true },
  { id: 2, time: "1:00 PM", title: "Study meet with Physics group", completed: false },
  { id: 3, time: "4:00 PM", title: "Start History essay draft", completed: false },
  { id: 4, time: "7:00 PM", title: "Complete Math homework", completed: false },
];

export const recentResources = [
  { id: 1, title: "Quantum Mechanics Cheatsheet.pdf", subject: "Physics", uploader: "Jane Doe", date: "2 days ago", imageId: "physics" },
  { id: 2, title: "Organic Reactions Summary.docx", subject: "Chemistry", uploader: "John Smith", date: "4 days ago", imageId: "chemistry" },
  { id: 3, title: "WWII Timeline.pdf", subject: "History", uploader: "Emily White", date: "1 week ago", imageId: "history" },
];

export const upcomingMeets = [
  { id: 1, title: "Physics Final Review", group: "Quantum Crew", date: "Tomorrow, 1:00 PM", members: 4 },
  { id: 2, title: "History Essay Brainstorm", group: "The Historians", date: "May 25, 3:00 PM", members: 3 },
];

export const activityFeed = [
    { id: 1, user: "Jane Doe", avatar: "https://picsum.photos/seed/avatar1/32/32", action: "uploaded a new resource", item: "Quantum Mechanics Cheatsheet.pdf", time: "2d ago" },
    { id: 2, user: "You", avatar: "https://picsum.photos/seed/user-avatar/32/32", action: "created a new study meet", item: "Physics Final Review", time: "3d ago" },
    { id: 3, user: "John Smith", avatar: "https://picsum.photos/seed/avatar2/32/32", action: "commented on", item: "Organic Reactions Summary.docx", time: "4d ago" },
    { id: 4, user: "Emily White", avatar: "https://picsum.photos/seed/avatar3/32/32", action: "joined the group", item: "The Historians", time: "5d ago" },
];
