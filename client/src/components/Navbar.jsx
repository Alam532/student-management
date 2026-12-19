import { ChevronRight, LogOut, Menu, Search } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingButton from './LoadingButton.jsx';

export default function Navbar({ onMenuClick }) {
  const { user, signOut } = useAuth();
  const [search, setSearch] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const pageName = location.pathname.startsWith('/students') ? 'Students' : 'Dashboard';

  function submitSearch(event) {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/students?search=${encodeURIComponent(query)}` : '/students');
  }

  function handleSignOut() {
    setLoggingOut(true);
    signOut();
    toast.success('You have signed out');
    navigate('/login', { replace: true });
    setLoggingOut(false);
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:gap-3 sm:px-6 lg:px-8">
      <button
        aria-label="Open navigation menu"
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        onClick={onMenuClick}
        type="button"
      >
        <Menu aria-hidden="true" className="h-5 w-5" />
      </button>
      <div className="hidden shrink-0 items-center gap-2 text-xs text-slate-400 lg:flex">
        <span>Workspace</span>
        <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-700">{pageName}</span>
      </div>
      <form className="relative min-w-0 flex-1 sm:max-w-xl" onSubmit={submitSearch} role="search">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        />
        <input
          aria-label="Search student records"
          className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
          maxLength={100}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search students..."
          type="search"
          value={search}
        />
      </form>
      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
        <span className="hidden h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 sm:flex">
          {user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}
        </span>
        <span className="hidden max-w-36 truncate text-sm font-medium text-slate-600 sm:inline">
          {user?.name}
        </span>
        <LoadingButton
          aria-label="Sign out"
          className="min-h-10 bg-white px-2 !text-slate-700 ring-1 ring-inset ring-slate-200 hover:bg-slate-50 hover:!text-slate-900 sm:px-3"
          loading={loggingOut}
          onClick={handleSignOut}
          type="button"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" />
          <span className="hidden sm:inline">Sign out</span>
        </LoadingButton>
      </div>
    </header>
  );
}
