'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type Tier = 'FREE' | 'STARTER' | 'GROWTH';

interface ProfileContextValue {
  tier: Tier;
  expiresAt: string | null;
  name: string;
  businessName: string;
  loading: boolean;
  refresh: () => void;
}

const ProfileContext = createContext<ProfileContextValue>({
  tier: 'FREE',
  expiresAt: null,
  name: '',
  businessName: '',
  loading: true,
  refresh: () => {},
});

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [tier, setTier] = useState<Tier>('FREE');
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [loading, setLoading] = useState(true);

  async function fetchProfile() {
    setLoading(true);
    try {
      const res = await fetch('/api/user/profile');
      if (res.ok) {
        const data = await res.json();
        setTier(data.subscription?.tier ?? data.tier ?? 'FREE');
        setExpiresAt(data.subscription?.expiresAt ?? data.expiresAt ?? null);
        setName(data.name ?? '');
        setBusinessName(data.businessName ?? '');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <ProfileContext.Provider value={{ tier, expiresAt, name, businessName, loading, refresh: fetchProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export const useProfile = () => useContext(ProfileContext);
