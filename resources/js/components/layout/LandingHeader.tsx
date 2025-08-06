import { useState } from 'react';
import { Menu, X, BookOpen, Users, Trophy, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import AppearanceToggleDropdown from '@/components/appearance-dropdown';

interface LandingHeaderProps {
  onLoginClick: () => void;
  onTryAsGuestClick: () => void;
}

const LandingHeader: React.FC<LandingHeaderProps> = ({ onLoginClick, onTryAsGuestClick }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    { name: 'Beranda', href: '#', icon: BookOpen },
    { name: 'Info PTN', href: '#ptn-info', icon: Users },
    { name: 'Tryout', href: '#tryout', icon: Trophy },
    { name: 'Video', href: '#video', icon: Video },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-primary">TOAPP</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigationItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="flex items-center space-x-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                <item.icon className="h-4 w-4" />
                <span>{item.name}</span>
              </a>
            ))}
          </nav>

          {/* Desktop CTA Buttons & Theme Toggle */}
          <div className="hidden md:flex items-center space-x-3">
            <AppearanceToggleDropdown />
            <Button variant="ghost" onClick={onTryAsGuestClick}>
              Coba Gratis
            </Button>
            <Button onClick={onLoginClick} variant="default">
              Masuk
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <AppearanceToggleDropdown />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className={cn(
            'md:hidden transition-all duration-200 ease-in-out overflow-hidden',
            isMobileMenuOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
          )}
        >
          <nav className="py-4 space-y-2">
            {navigationItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-muted-foreground rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.name}</span>
              </a>
            ))}
            <div className="flex flex-col space-y-2 pt-4 border-t">
              <Button variant="ghost" onClick={onTryAsGuestClick} className="justify-start">
                Coba Gratis
              </Button>
              <Button onClick={onLoginClick} className="justify-start">
                Masuk
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default LandingHeader;
