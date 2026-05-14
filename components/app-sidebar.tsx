"use client";

import * as React from "react";

import { NavMain } from "@/components/nav-main";
import { ThemeToggle } from "./theme-toggle";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarFooter,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { TerminalSquareIcon } from "lucide-react";
import Image from "next/image";

const data = {
  // user: {
  //   name: "shadcn",
  //   email: "m@example.com",
  //   avatar: "/avatars/shadcn.jpg",
  // },
  navMain: [
    {
      title: "Dashboard",
      url: "/",
      icon: <TerminalSquareIcon />,
      isActive: true,
      items: [
        {
          title: "Ranking",
          url: "/ranking",
        },
        {
          title: "History",
          url: "/history",
        },
        {
          title: "Calculation",
          url: "/calculation",
        },
        {
          title: "Members",
          url: "/members",
        },
      ],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <div className="flex items-center justify-between px-2 py-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <a href="/" className="flex items-center gap-2">
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <Image
                      src="/bicto.png"
                      alt="PickleBallZ Logo"
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                  </div>

                  <div className="grid text-left text-sm leading-tight">
                    <span className="truncate font-medium">Bicto Pikolbol</span>
                    <span className="truncate text-xs">Bicto Pikolbol</span>
                  </div>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>

          {/* 👇 ADD ANYTHING HERE */}
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <div className="px-4 py-3 text-xs text-muted-foreground space-y-0.5">
          <p>
            Build: 20260514
          </p>
          <p>©  {new Date().toLocaleDateString("en-US", {
              year: "numeric",
            })} Mor. All rights reserved.</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
