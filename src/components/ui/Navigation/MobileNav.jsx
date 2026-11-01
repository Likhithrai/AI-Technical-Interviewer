import React from 'react';
import { Drawer } from '../Layout/Drawer';
import { Link } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';

/**
 * MobileNav - Mobile slide-over drawer menu
 */
export const MobileNav = ({ isOpen, onClose, user, onLogout, links = [] }) => {
  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Navigation" position="right">
      <div className="flex flex-col h-full justify-between py-2">
        <div className="space-y-4">
          {user && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 mb-6">
              <div className="w-10 h-10 rounded-full bg-primary/20 text-primary border border-primary/40 flex items-center justify-center font-bold">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">{user?.name}</p>
                <p className="text-xs text-slate-400">{user?.email}</p>
              </div>
            </div>
          )}
          {links.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={onClose}
              className="block p-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {user && onLogout && (
          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors font-bold text-sm border border-red-500/30"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        )}
      </div>
    </Drawer>
  );
};

export default MobileNav;
