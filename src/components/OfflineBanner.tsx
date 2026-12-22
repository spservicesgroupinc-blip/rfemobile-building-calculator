import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { WifiOffIcon } from './Icons';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="offline-banner" role="status">
      <WifiOffIcon />
      <span>You&rsquo;re offline — the calculator keeps working from your device.</span>
    </div>
  );
};
