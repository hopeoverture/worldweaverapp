'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { User } from '@/lib/auth';

interface UserMenuProps {
  user: User;
}

export function UserMenu({ user }: UserMenuProps) {
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Sign out error:', error);
      } else {
        window.location.href = '/';
      }
    } catch (err) {
      console.error('Unexpected sign out error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <div className="flex items-center space-x-4">
        <div className="text-sm">
          <div className="font-medium text-gray-900">{user.email}</div>
          <div className="text-gray-500">ID: {user.id.substring(0, 8)}...</div>
        </div>
        <button
          onClick={handleSignOut}
          disabled={loading}
          className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-sm disabled:opacity-50"
        >
          {loading ? 'Signing out...' : 'Sign Out'}
        </button>
      </div>
    </div>
  );
}