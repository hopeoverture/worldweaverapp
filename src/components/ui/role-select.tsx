"use client";

import * as React from "react";
import { TUserRole } from "@/lib/db/types";
import { cn } from "@/lib/utils";
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuItem 
} from "./dropdown-menu";
import { RoleBadge } from "./role-badge";
import { ChevronDownIcon } from "lucide-react";

interface RoleSelectProps {
  value: TUserRole;
  onChange: (role: TUserRole) => void;
  disabled?: boolean;
  className?: string;
  allowedRoles?: TUserRole[];
}

const _roleLabels = {
  owner: "Owner",
  editor: "Editor",
  viewer: "Viewer"
};

const roleDescriptions = {
  owner: "Full access to world and settings",
  editor: "Can edit content and invite others",
  viewer: "Can view content only"
};

export function RoleSelect({ 
  value, 
  onChange, 
  disabled = false, 
  className,
  allowedRoles = ["owner", "editor", "viewer"]
}: RoleSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        className={cn(
          "flex items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        onClick={() => setIsOpen(!isOpen)}
      >
        <RoleBadge role={value} />
        <ChevronDownIcon className="h-4 w-4" />
      </DropdownMenuTrigger>
      
      {isOpen && (
        <DropdownMenuContent className="w-56">
          {allowedRoles.map((role) => (
            <DropdownMenuItem
              key={role}
              onClick={() => {
                onChange(role);
                setIsOpen(false);
              }}
              className="flex flex-col items-start gap-1 cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <RoleBadge role={role} />
                {role === value && (
                  <span className="text-xs text-muted-foreground">Current</span>
                )}
              </div>
              <span className="text-xs text-muted-foreground">
                {roleDescriptions[role]}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  );
}