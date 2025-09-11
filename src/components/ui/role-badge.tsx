import * as React from "react";
import { Badge } from "./badge";
import { TUserRole } from "@/lib/db/types";
import { cn } from "@/lib/utils";

interface RoleBadgeProps {
  role: TUserRole;
  className?: string;
}

const roleStyles = {
  owner: "bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-200",
  editor: "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200", 
  viewer: "bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200"
};

const roleLabels = {
  owner: "Owner",
  editor: "Editor", 
  viewer: "Viewer"
};

export function RoleBadge({ role, className }: RoleBadgeProps) {
  return (
    <Badge 
      variant="outline"
      className={cn(roleStyles[role], className)}
    >
      {roleLabels[role]}
    </Badge>
  );
}