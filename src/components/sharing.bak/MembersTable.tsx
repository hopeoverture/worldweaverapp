"use client";

import { TWorldMember, TUserRole } from "@/lib/db/types";
import { RoleBadge } from "@/components/ui/role-badge";
import { RoleSelect } from "@/components/ui/role-select";
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuItem,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { MoreHorizontalIcon, CrownIcon, UserMinusIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";

interface MembersTableProps {
  members: (TWorldMember & { user: { email: string, display_name: string | null } })[];
  currentUserId: string;
  userRole: TUserRole;
  onUpdateRole: (memberId: string, role: TUserRole) => Promise<void>;
  onRemoveMember: (memberId: string) => Promise<void>;
  onTransferOwnership: (memberId: string) => Promise<void>;
  className?: string;
}

export function MembersTable({ 
  members, 
  currentUserId,
  userRole,
  onUpdateRole, 
  onRemoveMember,
  onTransferOwnership,
  className 
}: MembersTableProps) {
  const [updatingMember, setUpdatingMember] = useState<string | null>(null);

  const canManageMembers = userRole === "owner";
  const canEditRoles = userRole === "owner";

  const handleRoleUpdate = async (memberId: string, newRole: TUserRole) => {
    if (!canEditRoles) return;
    
    setUpdatingMember(memberId);
    try {
      await onUpdateRole(memberId, newRole);
    } finally {
      setUpdatingMember(null);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!canManageMembers) return;
    
    if (confirm("Are you sure you want to remove this member? They will lose access to this world.")) {
      await onRemoveMember(memberId);
    }
  };

  const handleTransferOwnership = async (memberId: string, memberEmail: string) => {
    if (!canManageMembers) return;
    
    if (confirm(`Are you sure you want to transfer ownership to ${memberEmail}? You will become an editor and they will become the new owner.`)) {
      await onTransferOwnership(memberId);
    }
  };

  if (members.length === 0) {
    return (
      <div className={`text-center py-8 text-gray-500 ${className}`}>
        <p>No members found.</p>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <h3 className="text-lg font-medium text-gray-900">Members</h3>
      
      <div className="overflow-hidden rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Member
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Joined
              </th>
              <th className="relative px-6 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {members.map((member) => {
              const isCurrentUser = member.user_id === currentUserId;
              const isOwner = member.role === "owner";
              const canEditThisMember = canEditRoles && !isOwner && !isCurrentUser;
              const canRemoveThisMember = canManageMembers && !isOwner && !isCurrentUser;
              const canTransferToThisMember = canManageMembers && !isOwner && !isCurrentUser;

              return (
                <tr key={member.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center">
                      <div>
                        <div className="flex items-center space-x-2">
                          <div className="text-sm font-medium text-gray-900">
                            {member.user.display_name || member.user.email}
                          </div>
                          {isOwner && <CrownIcon className="h-4 w-4 text-yellow-500" />}
                          {isCurrentUser && (
                            <span className="text-xs text-gray-500">(You)</span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500">
                          {member.user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    {canEditThisMember ? (
                      <RoleSelect
                        value={member.role}
                        onChange={(newRole) => handleRoleUpdate(member.id, newRole)}
                        disabled={updatingMember === member.id}
                        allowedRoles={["editor", "viewer"]}
                        className="w-32"
                      />
                    ) : (
                      <RoleBadge role={member.role} />
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {formatDistanceToNow(new Date(member.created_at), { addSuffix: true })}
                  </td>
                  <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium">
                    {(canRemoveThisMember || canTransferToThisMember) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger className="rounded-md p-1 hover:bg-gray-100">
                          <MoreHorizontalIcon className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          {canTransferToThisMember && (
                            <>
                              <DropdownMenuItem
                                onClick={() => handleTransferOwnership(member.user_id, member.user.email)}
                                className="flex items-center space-x-2"
                              >
                                <CrownIcon className="h-4 w-4" />
                                <span>Transfer Ownership</span>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                            </>
                          )}
                          {canRemoveThisMember && (
                            <DropdownMenuItem
                              onClick={() => handleRemoveMember(member.user_id)}
                              className="flex items-center space-x-2 text-red-600"
                            >
                              <UserMinusIcon className="h-4 w-4" />
                              <span>Remove Member</span>
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}