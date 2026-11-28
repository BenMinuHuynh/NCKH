import { Link, useRouterState } from "@tanstack/react-router";
import { Activity, HeartPulse, History, MessagesSquare, User } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSupabaseAuth } from "@/lib/supabase";

const baseItems = [
  { title: "Trang chính", url: "/", icon: Activity },
  { title: "Lịch sử", url: "/history", icon: History },
  { title: "Tư vấn Bác sĩ", url: "/chat", icon: MessagesSquare },
  { title: "Tài khoản", url: "/account", icon: User },
] as const;

export function AppSidebar() {
  const { state } = useSidebar();
  const { user, isAuthenticated } = useSupabaseAuth();
  const collapsed = state === "collapsed";
  const currentPath = useRouterState({
    select: (router) => router.location.pathname,
  });

  const isPregnantWoman =
    isAuthenticated && user?.user_metadata?.role === "Phụ nữ mang thai";

  const items = isPregnantWoman
    ? [
        baseItems[0],
        baseItems[1],
        {
          title: "Giám sát tâm lý thai kì",
          url: "/pregnancy",
          icon: HeartPulse,
        },
        baseItems[2],
        baseItems[3],
      ]
    : baseItems;

  const isActive = (path: string) =>
    path === "/" ? currentPath === "/" : currentPath.startsWith(path);

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Giám sát</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <Link
                      to={item.url}
                      className="flex items-center gap-2 hover:bg-muted/50"
                    >
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
