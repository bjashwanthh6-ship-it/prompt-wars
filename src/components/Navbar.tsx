import { Compass, FlaskConical, Home, Map, CalendarCheck2 } from 'lucide-react';
import type { PageId } from '../types.ts';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  hasStarted: boolean;
}

const DESKTOP_LINKS: Array<{ id: PageId; label: string }> = [
  { id: 'how-it-works', label: 'How it works' },
  { id: 'discover', label: 'Discover' },
  { id: 'try', label: 'Try' },
  { id: 'my-path', label: 'My Path' },
  { id: 'this-week', label: 'This Week' },
];

const MOBILE_TABS: Array<{ id: PageId; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'try', label: 'Try', icon: FlaskConical },
  { id: 'my-path', label: 'My Path', icon: Map },
  { id: 'this-week', label: 'This Week', icon: CalendarCheck2 },
];

export function Navbar({ currentPage, onNavigate, hasStarted }: NavbarProps) {
  return (
    <>
      <header className="w-full border-b border-[#1E1B4B]/10 bg-[#FAF7F2]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-xl font-bold tracking-tight text-[#1E1B4B] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#C93B2B] transition-colors"
          >
            TryPath
          </button>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {DESKTOP_LINKS.map((link) => {
              const isActive = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#C93B2B] text-[#1E1B4B]'
                      : 'border-transparent text-[#433E70] hover:text-[#1E1B4B] hover:border-[#1E1B4B]/25'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('how-it-works')}
              className="md:hidden text-xs font-semibold text-[#433E70] hover:text-[#1E1B4B] px-2.5 py-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => onNavigate(hasStarted ? 'discover' : 'discover')}
              className="rounded-xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {hasStarted ? 'My journey' : 'Start my journey'}
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#1E1B4B]/12 bg-[#FAF7F2]/95 backdrop-blur-md"
      >
        <div className="grid grid-cols-5 items-center h-15">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentPage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] px-1 transition-colors cursor-pointer ${
                  isActive ? 'text-[#C93B2B]' : 'text-[#433E70] hover:text-[#1E1B4B]'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.8} />
                <span className="mt-1 text-[11px] font-semibold leading-none whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
