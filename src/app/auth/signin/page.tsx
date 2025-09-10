import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SignInForm } from "@/components/auth/sign-in-form";

export default async function SignInPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Redirect if already signed in
  if (user) {
    redirect("/worlds");
  }

  return (
    <div className="flex h-screen w-full items-center justify-center px-4">
      <SignInForm />
    </div>
  );
}