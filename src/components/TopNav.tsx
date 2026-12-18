import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface TopNavProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenBooking: () => void;
}

export function TopNav({
  currentPath,
  onNavigate,
  onJumpToSection,
  onOpenBooking,
}: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (target: string, isRoute = false) => {
    setMobileOpen(false);
    if (isRoute) {
      onNavigate(target);
      return;
    }
    if (currentPath !== '/') {
      onNavigate('/');
      setTimeout(() => onJumpToSection(target), 80);
    } else {
      onJumpToSection(target);
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#123B60]/10 bg-white/95">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('/', true)}
          className="font-display cursor-pointer text-xl font-bold tracking-tight text-[#123B60] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1769AA]"
        >
          Medora
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#123B60]/75 md:flex"
        >
          <button
            type="button"
            onClick={() => handleNavClick('tour-start')}
            className="cursor-pointer whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#1769AA] hover:text-[#123B60] focus-visible:outline-2 focus-visible:outline-[#1769AA]"
          >
            Hospital Tour
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('departments')}
            className="cursor-pointer whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#1769AA] hover:text-[#123B60] focus-visible:outline-2 focus-visible:outline-[#1769AA]"
          >
            Departments
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('doctors')}
            className="cursor-pointer whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#1769AA] hover:text-[#123B60] focus-visible:outline-2 focus-visible:outline-[#1769AA]"
          >
            Specialists
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('patient-care')}
            className="cursor-pointer whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#1769AA] hover:text-[#123B60] focus-visible:outline-2 focus-visible:outline-[#1769AA]"
          >
            Patient Care
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('/admin', true)}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b py-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#1769AA] ${
              currentPath === '/admin'
                ? 'border-[#1769AA] text-[#1769AA]'
                : 'border-transparent hover:border-[#1769AA] hover:text-[#123B60]'
            }`}
          >
            Admin Portal
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBooking}
            className="hidden cursor-pointer rounded-lg bg-[#1769AA] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123B60] whitespace-nowrap shrink-0 sm:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1769AA]"
          >
            Book Appointment
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#123B60]/15 text-[#123B60] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#123B60]/10 bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-[#123B60]">
            <button
              type="button"
              onClick={() => handleNavClick('tour-start')}
              className="py-2 text-left"
            >
              Hospital Tour
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('departments')}
              className="py-2 text-left"
            >
              Departments
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('doctors')}
              className="py-2 text-left"
            >
              Specialists
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('patient-care')}
              className="py-2 text-left"
            >
              Patient Care
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('/admin', true)}
              className="py-2 text-left text-[#1769AA]"
            >
              Admin Portal
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenBooking();
              }}
              className="mt-2 rounded-lg bg-[#1769AA] px-4 py-3 text-center font-semibold text-white"
            >
              Book Appointment
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
