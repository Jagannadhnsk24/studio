
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpenCheck, LayoutDashboard, FolderKanban, CalendarClock, Bot, Settings, LogOut, Users, Wand2 } from "lucide-react";
import { SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { logOut } from "@/lib/firebase/auth";
import { useToast } from "@/hooks/use-toast";

export function MainNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();

  const menuItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/groups", label: "Study Groups", icon: Users },
    { href: "/resources", label: "Resources", icon: FolderKanban },
    { href: "/meets", label: "Study Meets", icon: CalendarClock },
  ];

  const aiMenuItems = [
    { href: "/chatbot", label: "AI Assistant", icon: Bot },
    { href: "/quizzes", label: "AI Quizzes", icon: Wand2 },
  ];

  const handleLogout = async () => {
    try {
      await logOut();
      router.push('/login');
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Logout failed',
        description: 'There was a problem logging out. Please try again.',
      });
    }
  }

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
            <BookOpenCheck className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold font-headline">StudyHub</span>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href}>
                <SidebarMenuButton isActive={pathname.startsWith(item.href)}>
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
        <Separator className="my-2" />
         <SidebarMenu>
          {aiMenuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href}>
                <SidebarMenuButton isActive={pathname.startsWith(item.href)}>
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <Separator />
      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="/settings">
              <SidebarMenuButton isActive={pathname.startsWith("/settings")}>
                <Settings className="h-5 w-5" />
                <span>Settings</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout}>
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
