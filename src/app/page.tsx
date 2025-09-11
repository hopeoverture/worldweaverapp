import Link from 'next/link';
import { getUser } from '@/lib/auth';

export default async function Home() {
  const user = await getUser();

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-xl text-center space-y-6">
        <h1 className="text-4xl font-bold">WorldWeaver</h1>
        <p className="text-gray-600 text-lg">
          Production-ready worldbuilding CMS built on Next.js + Supabase
        </p>
        
        {user ? (
          <div className="space-y-4">
            <p className="text-green-600">Welcome back, {user.email}!</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/worlds"
                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg"
              >
                Go to Worlds
              </Link>
              <Link
                href="/profile"
                className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg"
              >
                View Profile
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-600">
              Get started by signing in to your account.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/auth/signin"
                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg"
              >
                Sign In
              </Link>
              <Link
                href="/auth/signup"
                className="bg-green-500 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg"
              >
                Sign Up
              </Link>
            </div>
          </div>
        )}

        <div className="pt-4 border-t">
          <a
            href="/api/health"
            className="text-sm text-gray-500 hover:text-gray-700 underline underline-offset-4"
          >
            API Healthcheck
          </a>
        </div>
      </div>
    </main>
  );
}
