'use client';

import { createAuthClient } from 'better-auth/react';
import { adminClient } from 'better-auth/client/plugins';
import { normalizeUrl } from '@/lib/normalize-url';

export const authClient = createAuthClient({
  baseURL:
    typeof window !== 'undefined'
      ? window.location.origin
      : normalizeUrl(process.env.NEXT_PUBLIC_APP_URL),
  plugins: [adminClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
