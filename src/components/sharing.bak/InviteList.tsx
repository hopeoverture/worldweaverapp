"use client";

import { TWorldInvitation } from "@/lib/db/types";
import { RoleBadge } from "@/components/ui/role-badge";
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuItem 
} from "@/components/ui/dropdown-menu";
import { MoreHorizontalIcon, RotateCcwIcon, XIcon, ClockIcon, CheckIcon, AlertCircleIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface InviteListProps {
  invitations: TWorldInvitation[];
  onCancel: (invitationId: string) => Promise<void>;
  onResend: (invitationId: string) => Promise<void>;
  className?: string;
}

const statusIcons = {
  pending: <ClockIcon className="h-4 w-4 text-yellow-500" />,
  accepted: <CheckIcon className="h-4 w-4 text-green-500" />,
  canceled: <XIcon className="h-4 w-4 text-gray-500" />,
  expired: <AlertCircleIcon className="h-4 w-4 text-red-500" />
};

const statusLabels = {
  pending: "Pending",
  accepted: "Accepted", 
  canceled: "Canceled",
  expired: "Expired"
};

export function InviteList({ 
  invitations, 
  onCancel, 
  onResend, 
  className 
}: InviteListProps) {
  if (invitations.length === 0) {
    return (
      <div className={`text-center py-8 text-gray-500 ${className}`}>
        <p>No invitations have been sent yet.</p>
        <p className="text-sm">Send your first invitation above to get started.</p>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <h3 className="text-lg font-medium text-gray-900">Pending Invitations</h3>
      
      <div className="space-y-2">
        {invitations.map((invitation) => (
          <div
            key={invitation.id}
            className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4"
          >
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                {statusIcons[invitation.status]}
                <span className="text-sm font-medium text-gray-900">
                  {invitation.email}
                </span>
              </div>
              
              <RoleBadge role={invitation.role} />
              
              <span className="text-sm text-gray-500">
                {statusLabels[invitation.status]}
              </span>
            </div>

            <div className="flex items-center space-x-3">
              <div className="text-sm text-gray-500">
                {invitation.status === "pending" && (
                  <>
                    Expires {formatDistanceToNow(new Date(invitation.expires_at), { addSuffix: true })}
                  </>
                )}
                {invitation.status === "accepted" && invitation.used_at && (
                  <>
                    Accepted {formatDistanceToNow(new Date(invitation.used_at), { addSuffix: true })}
                  </>
                )}
                {invitation.status === "canceled" && (
                  <>Canceled</>
                )}
                {invitation.status === "expired" && (
                  <>Expired</>
                )}
              </div>

              {invitation.status === "pending" && (
                <DropdownMenu>
                  <DropdownMenuTrigger className="rounded-md p-1 hover:bg-gray-100">
                    <MoreHorizontalIcon className="h-4 w-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem
                      onClick={() => onResend(invitation.id)}
                      className="flex items-center space-x-2"
                    >
                      <RotateCcwIcon className="h-4 w-4" />
                      <span>Resend</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onCancel(invitation.id)}
                      className="flex items-center space-x-2 text-red-600"
                    >
                      <XIcon className="h-4 w-4" />
                      <span>Cancel</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}