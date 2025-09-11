"use client";

import { useState } from "react";
import { TWorldInvitation, TWorld } from "@/lib/db/types";
import { RoleBadge } from "@/components/ui/role-badge";
import { useRouter } from "next/navigation";

interface InvitationAcceptClientProps {
  invitation: TWorldInvitation;
  world: TWorld;
  token: string;
}

export function InvitationAcceptClient({ invitation, world, token }: InvitationAcceptClientProps) {
  const [isAccepting, setIsAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleAccept = async () => {
    setIsAccepting(true);
    setError(null);

    try {
      const response = await fetch("/api/invitations/accept", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to accept invitation");
      }

      if (data.success) {
        // Redirect to the world
        router.push(`/worlds/${data.world_id}`);
      } else {
        throw new Error(data.error || "Failed to accept invitation");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsAccepting(false);
    }
  };

  const handleDecline = () => {
    router.push("/worlds");
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        {/* World Info */}
        <div className="mb-6 text-center">
          {world.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img 
              src={world.image_url} 
              alt="" 
              className="mx-auto mb-4 h-20 w-20 rounded-lg object-cover" 
            />
          )}
          <h2 className="text-lg font-semibold text-gray-900">{world.title}</h2>
          {world.summary && (
            <p className="text-sm text-gray-600 mt-2">{world.summary}</p>
          )}
        </div>

        {/* Invitation Details */}
        <div className="mb-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Role:</span>
            <RoleBadge role={invitation.role} />
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Invited by:</span>
            <span className="text-sm text-gray-600">{invitation.email}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Expires:</span>
            <span className="text-sm text-gray-600">
              {new Date(invitation.expires_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex space-x-3">
          <button
            onClick={handleAccept}
            disabled={isAccepting}
            className="flex-1 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAccepting ? "Accepting..." : "Accept Invitation"}
          </button>
          
          <button
            onClick={handleDecline}
            disabled={isAccepting}
            className="flex-1 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Decline
          </button>
        </div>

        {/* Additional Info */}
        <div className="mt-4 rounded-md bg-gray-50 p-3">
          <p className="text-xs text-gray-600">
            By accepting this invitation, you&apos;ll gain access to this world according to your assigned role.
            You can leave the world at any time from the settings page.
          </p>
        </div>
      </div>
    </div>
  );
}