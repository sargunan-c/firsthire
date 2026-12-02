import { NavLink } from 'react-router-dom';
import { Briefcase, Bookmark } from 'lucide-react';
import { useJobsStore } from '@/stores/useJobsStore';

export function MobileNav() {
  const savedCount = useJobsStore((s) => s.savedJobIds.length);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-1 items-center justify-center gap-2 py-3 text-xs font-semibold transition-colors ${
      isActive ? 'text-brand-600 border-t-2 border-brand-600' : 'text-slate-600'
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-30 flex border-t border-slate-200 bg-white lg:hidden"
    >
      <NavLink to="/" end className={linkClass}>
        <Briefcase className="h-4 w-4" aria-hidden="true" />
        <span>Discover</span>
      </NavLink>
      <NavLink to="/saved" className={linkClass}>
        <Bookmark className="h-4 w-4" aria-hidden="true" />
        <span>Saved ({savedCount})</span>
      </NavLink>
    </nav>
  );
}
