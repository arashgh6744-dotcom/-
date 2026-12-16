import { getCurrentUser } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { HeaderClient } from './HeaderClient';

export async function Header() {
  const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  return (
    <HeaderClient
      user={user ? { name: user.name, role: user.role } : null}
      shippingNote={settings.shippingNote}
      phone={settings.phone}
    />
  );
}
