import Link from 'next/link';
import { requireAuth, getSession } from '@/lib/auth';
import { UserMenu } from '@/components/ui/user-menu';

export default async function ProfilePage() {
  const user = await requireAuth();
  const session = await getSession();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">User Profile</h1>
              <p className="text-sm text-gray-600">Your account information</p>
            </div>
            <UserMenu user={user} />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">User Information</h3>
              <dl className="grid grid-cols-1 gap-x-4 gap-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Email</dt>
                  <dd className="text-sm text-gray-900">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">User ID</dt>
                  <dd className="text-sm text-gray-900 font-mono">{user.id}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Email Confirmed</dt>
                  <dd className="text-sm text-gray-900">
                    {user.email_confirmed_at ? (
                      <span className="text-green-600">✓ Confirmed</span>
                    ) : (
                      <span className="text-yellow-600">⚠ Pending</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Created</dt>
                  <dd className="text-sm text-gray-900">
                    {new Date(user.created_at).toLocaleDateString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Last Sign In</dt>
                  <dd className="text-sm text-gray-900">
                    {user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : 'Never'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Session Information</h3>
              {session ? (
                <dl className="grid grid-cols-1 gap-x-4 gap-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Access Token</dt>
                    <dd className="text-sm text-gray-900 font-mono truncate">
                      {session.access_token.substring(0, 20)}...
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Expires At</dt>
                    <dd className="text-sm text-gray-900">
                      {new Date(session.expires_at! * 1000).toLocaleString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Token Type</dt>
                    <dd className="text-sm text-gray-900">{session.token_type}</dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-gray-500">No active session</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Raw User Data</h3>
            <div className="bg-gray-50 rounded-md p-4 overflow-auto">
              <pre className="text-xs text-gray-800 whitespace-pre-wrap">
                {JSON.stringify({ user, session }, null, 2)}
              </pre>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/worlds"
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Back to Worlds
          </Link>
        </div>
      </main>
    </div>
  );
}