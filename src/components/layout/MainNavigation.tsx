'use client';

import { useState, useEffect, useMemo, memo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Menu, X, Settings, MessageSquare, Bookmark } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';
import { Logo } from '@/components/ui/Logo';
import { MAIN_NAV_ITEMS } from '@/config';
import { cn } from '@/lib/utils';


// Memoized Logo component to prevent unnecessary re-renders
const MemoizedLogo = memo(({ isScrolled }: { isScrolled: boolean }) => (
  <Link href="/" className="flex items-center whitespace-nowrap">
    <Logo
      size="md"
      showText={!isScrolled}
      className="text-black dark:text-white"
      textClassName="text-lg md:text-xl font-semi tracking-widest uppercase text-[9px]"
    />
  </Link>
));
MemoizedLogo.displayName = 'MemoizedLogo';

// Memoized navigation links to prevent re-renders
const MemoizedNavLinks = memo(() => {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href;

  return (
    <div className="flex items-center space-x-8">
      {MAIN_NAV_ITEMS.map((item) => {
        return (
          <Link
            key={item.id}
            href={item.href}
            className={cn(
              "text-sm font-medium transition-colors",
              isActive(item.href)
                ? "text-foreground"
                : "text-foreground/80 hover:text-foreground"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
});
MemoizedNavLinks.displayName = 'MemoizedNavLinks';

function MainNavigation({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Optimized initialization with throttled scroll handler
  useEffect(() => {
    // Set mounted state
    setMounted(true);

    // Throttled scroll handler for better performance
    const handleScroll = () => {
      // Check window.scrollY for window-level scroll
      // Check document.body.scrollTop or documentElement.scrollTop for body-level scroll
      const scrollY = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop;
      setIsScrolled(scrollY > 50);
    };

    // Use passive listener for better performance
    // Listen on window (captures most) AND body just in case
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    // Some browsers/setup might fire scroll on body
    document.body.addEventListener('scroll', handleScroll, { passive: true });

    // Check initial scroll position
    handleScroll();

    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
      document.body.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Use memoized logo component
  const logoElement = useMemo(() => (
    <MemoizedLogo isScrolled={isScrolled} />
  ), [isScrolled]);

  // Show invisible placeholder during SSR to prevent layout shift, then show content immediately
  if (!mounted) {
    return (
      <>
        {/* Invisible placeholder that matches exact final layout */}
        <header>
          <nav className="fixed z-20 w-full px-2 group top-0 left-0 right-0">
            <div className={cn(
              'mx-auto mt-2 px-3 sm:px-4 md:px-6 transition-all duration-300',
              'max-w-7xl'
            )}>
              <div className={cn(
                'relative flex flex-wrap items-center justify-between gap-4 py-3 lg:w-full lg:gap-0 lg:py-4',
                'max-w-[100vw]'
              )}>
                <div className="flex w-full justify-between lg:w-auto">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 opacity-0" /> {/* Invisible logo placeholder */}
                  </div>
                  <div className="lg:hidden">
                    <div className="w-6 h-6 opacity-0" /> {/* Invisible menu button placeholder */}
                  </div>
                </div>
                <div className="hidden lg:flex lg:items-center lg:space-x-4">
                  <div className="flex items-center space-x-8">
                    <div className="h-4 w-16 opacity-0" />
                    <div className="h-4 w-20 opacity-0" />
                    <div className="h-4 w-16 opacity-0" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="h-8 w-16 opacity-0" />
                    <div className="h-8 w-20 opacity-0" />
                  </div>
                </div>
              </div>
            </div>
          </nav>
        </header>
        <main className="flex-1 w-full overflow-x-hidden">
          {children}
        </main>
      </>
    );
  }

  return (
    <>
      <header>
        <nav
          data-state={isMobileMenuOpen ? 'active' : 'inactive'}
          className={cn(
            "z-20 w-full px-2 group left-0 right-0",
            // Use absolute positioning for topics and questions pages so it scroll away
            // Use fixed positioning users expect for all other pages
            pathname?.startsWith('/topics') || pathname?.startsWith('/questions')
              ? "absolute top-0"
              : "fixed top-0"
          )}
        >
          <div
            className={cn(
              'mx-auto mt-2 px-3 sm:px-4 md:px-6 transition-all duration-300',
              isScrolled
                ? 'max-w-5xl rounded-2xl border bg-background/80 dark:bg-background/70 backdrop-blur-lg dark:border-white/10'
                : 'max-w-7xl'
            )}
          >
            <div
              className={cn(
                'relative flex flex-wrap items-center justify-between gap-4 py-3 lg:w-full lg:gap-0 lg:py-4',
                'max-w-[100vw]'
              )}
            >
              <div className="flex w-full justify-between lg:w-auto">
                <div className="flex items-center space-x-2">
                  {logoElement}
                </div>

                <Sheet
                  open={isMobileMenuOpen}
                  onOpenChange={setIsMobileMenuOpen}
                >
                  <SheetTrigger asChild>
                    <button
                      aria-label={
                        isMobileMenuOpen == true ? 'Close Menu' : 'Open Menu'
                      }
                      className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden group"
                    >
                      <Menu className="group-data-[state=open]:rotate-180 group-data-[state=open]:scale-0 group-data-[state=open]:opacity-0 m-auto size-6 duration-300 ease-in-out" />
                      <X className="group-data-[state=open]:rotate-0 group-data-[state=open]:scale-100 group-data-[state=open]:opacity-100 absolute inset-0 m-auto size-6 -rotate-180 scale-0 opacity-0 duration-300 ease-in-out" />
                    </button>
                  </SheetTrigger>
                  <SheetContent
                    side="right"
                    className="w-full max-w-sm bg-background border-l border-border/20 p-0 flex flex-col h-full"
                  >
                    <SheetHeader className="sr-only">
                      <SheetTitle>Navigation Menu</SheetTitle>
                    </SheetHeader>

                    {/* Clean, minimal mobile menu */}
                    <div className="flex flex-col h-full">
                      {/* Navigation Links */}
                      <nav className="flex-1 px-6 py-8">
                        <div className="space-y-1">
                          {MAIN_NAV_ITEMS.map((item) => {
                            return (
                              <SheetClose key={item.id} asChild>
                                <Link
                                  href={item.href}
                                  onClick={() => setIsMobileMenuOpen(false)}
                                  className="flex items-center px-3 py-4 text-lg font-medium text-foreground hover:text-primary hover:bg-accent/50 rounded-lg transition-colors"
                                >
                                  {item.label}
                                </Link>
                              </SheetClose>
                            );
                          })}
                        </div>
                      </nav>

                      {/* Public links */}
                      <div className="px-6 py-6 border-t border-border/20">
                        <div className="space-y-2">
                          <SheetClose asChild>
                            <Link
                              href="/settings"
                              className="flex items-center w-full px-3 py-2 text-sm text-foreground hover:bg-accent/50 rounded-lg transition-colors"
                            >
                              <Settings className="mr-2 h-4 w-4" />
                              Settings
                            </Link>
                          </SheetClose>
                          <SheetClose asChild>
                            <Link
                              href="/bookmarks"
                              className="flex items-center w-full px-3 py-2 text-sm text-foreground hover:bg-accent/50 rounded-lg transition-colors"
                            >
                              <Bookmark className="mr-2 h-4 w-4" />
                              Bookmarks
                            </Link>
                          </SheetClose>
                          <SheetClose asChild>
                            <Link
                              href="/transcripts"
                              className="flex items-center w-full px-3 py-2 text-sm text-foreground hover:bg-accent/50 rounded-lg transition-colors"
                            >
                              <MessageSquare className="mr-2 h-4 w-4" />
                              Transcripts
                            </Link>
                          </SheetClose>
                        </div>

                        {/* Bottom action bar */}
                        <div className="flex items-center justify-start w-full px-3 py-2 mt-4">
                          <ThemeSwitcher />
                        </div>
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>

              {/* Desktop Navigation - Memoized */}
              <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:flex">
                <MemoizedNavLinks />
              </div>

              {/* Quick links - Right aligned */}
              <div className="hidden lg:flex lg:items-center lg:space-x-1">
                <Link
                  href="/settings"
                  aria-label="Settings"
                  className="flex items-center justify-center h-9 w-9 rounded-full text-foreground/70 hover:text-foreground hover:bg-accent/50 transition-colors"
                >
                  <Settings className="h-4 w-4" />
                </Link>
                <Link
                  href="/bookmarks"
                  aria-label="Bookmarks"
                  className="flex items-center justify-center h-9 w-9 rounded-full text-foreground/70 hover:text-foreground hover:bg-accent/50 transition-colors"
                >
                  <Bookmark className="h-4 w-4" />
                </Link>
                <Link
                  href="/transcripts"
                  aria-label="Transcripts"
                  className="flex items-center justify-center h-9 w-9 rounded-full text-foreground/70 hover:text-foreground hover:bg-accent/50 transition-colors"
                >
                  <MessageSquare className="h-4 w-4" />
                </Link>
                <ThemeSwitcher />
              </div>
            </div>
          </div>
        </nav>
      </header>

      <main className={cn(
        "flex-1 w-full",
        // Only add top padding for pages with fixed nav (non-topics/questions pages)
        // Topics/questions pages have absolute nav that scrolls with content
        !(pathname?.startsWith('/topics') || pathname?.startsWith('/questions')) && "pt-14"
      )}>
        {children}
      </main>
    </>
  );
}

export default MainNavigation;