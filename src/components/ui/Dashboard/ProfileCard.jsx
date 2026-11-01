import React from 'react';
import { Card } from '../Layout/Card';
import { User, Shield } from 'lucide-react';

/**
 * ProfileCard - Candidate user profile summary widget
 */
export const ProfileCard = ({ user }) => {
  if (!user) return null;

  return (
    <Card className="flex items-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-primary/20 shrink-0">
        {user?.name?.charAt(0).toUpperCase() || <User className="w-7 h-7" />}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-lg font-bold text-white truncate">{user?.name}</h3>
        <p className="text-xs text-slate-400 truncate">{user?.email}</p>
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-accent font-semibold">
          <Shield className="w-3.5 h-3.5" />
          <span>Candidate Account</span>
        </div>
      </div>
    </Card>
  );
};

export default ProfileCard;
