import { getUser } from "@/lib/auth";
import { getWorldInvitationByToken } from "@/lib/db/members";
import { getWorldById } from "@/lib/db/worlds";
import { InvitationAcceptClient } from "./InvitationAcceptClient";
import Link from "next/link";

export default async function InvitationAcceptPage({ params }: { params: { token: string } }) {
  const user = await getUser();
  
  if (!user) {
    return (
      <section className="space-y-6 text-center">
        <h1 className="text-2xl font-semibold">Sign In Required</h1>
        <p className="text-gray-600">
          You need to sign in to accept this invitation.
        </p>
        <Link 
          href={`/login?returnTo=${encodeURIComponent(`/invitations/${params.token}`)}`}
          className="inline-block rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Sign In
        </Link>
      </section>
    );
  }

  try {
    const invitation = await getWorldInvitationByToken(params.token);
    
    if (!invitation) {
      return (
        <section className="space-y-6 text-center">
          <h1 className="text-2xl font-semibold">Invalid Invitation</h1>
          <p className="text-gray-600">
            This invitation link is invalid, expired, or has already been used.
          </p>
          <Link 
            href="/worlds"
            className="inline-block underline underline-offset-4"
          >
            Go to Your Worlds
          </Link>
        </section>
      );
    }

    const world = await getWorldById({ userId: user.id }, invitation.world_id);

    return (
      <section className="space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold">You&apos;ve Been Invited!</h1>
          <p className="text-gray-600">
            You&apos;ve been invited to join <strong>{world.title}</strong>
          </p>
        </div>

        <InvitationAcceptClient 
          invitation={invitation}
          world={world}
          token={params.token}
        />
      </section>
    );
  } catch (error) {
    console.error("Error loading invitation:", error);
    
    return (
      <section className="space-y-6 text-center">
        <h1 className="text-2xl font-semibold">Error</h1>
        <p className="text-gray-600">
          There was an error loading this invitation. It may have expired or been canceled.
        </p>
        <Link 
          href="/worlds"
          className="inline-block underline underline-offset-4"
        >
          Go to Your Worlds
        </Link>
      </section>
    );
  }
}