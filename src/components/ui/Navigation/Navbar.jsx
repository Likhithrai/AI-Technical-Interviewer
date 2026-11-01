import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Code, LogOut, Menu } from 'lucide-react';
import { MobileNav } from './MobileNav';

/**
 * Navbar - Shared top navigation bar component across protected pages
 */
export const Navbar = ({ user, onLogout, links = [] }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 left-0 right-0 h-16 sm:h-20 bg-slate-900/60 backdrop-blur-xl border-b border-slate-800 flex items-center justify-between px-4 sm:px-8 z-30 shadow-md">
        {/* Brand Logo */}
        <Link to="/dashboard" className="flex items-center gap-2.5 group focus:outline-none">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
            <Code className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white group-hover:text-primary transition-colors">
            AI Interviewer
          </span>
        </Link>

        {/* Desktop Nav Actions */}
        <div className="hidden md:flex items-center gap-6">
          {links.map((link) => (
            <Link key={link.href} to={link.href} className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
              {link.label}
            </Link>
          ))}
          {user && (
            <div className="flex items-center gap-4 pl-4 border-l border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200 font-bold text-sm shadow-inner">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-semibold text-slate-200">{user?.name}</span>
              </div>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          onClick={() => setIsMobileOpen(true)}
          className="md:hidden p-2 rounded-xl text-slate-300 hover:bg-slate-800 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* Mobile Drawer */}
      <MobileNav
        isOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
        user={user}
        onLogout={onLogout}
        links={links}
      />
    </>
  );
};

export default Navbar;
