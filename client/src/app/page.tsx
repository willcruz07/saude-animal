import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { KEYS } from '@/paths';

export default function RootRedirectPage() {
  const cookie = cookies().get(KEYS.COOKIES.USER_SESSIONS);
  if (cookie?.value) {
    redirect('/home');
  }
  redirect('/login');
}
