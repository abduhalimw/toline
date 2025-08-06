import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import { Monitor, Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  variant?: 'icon' | 'button';
  showLabel?: boolean;
  className?: string;
}

export function ThemeToggle({
  variant = 'icon',
  showLabel = false,
  className = ''
}: ThemeToggleProps) {
  const { appearance, updateAppearance } = useAppearance();

  const handleToggle = () => {
    switch (appearance) {
      case 'light':
        updateAppearance('dark');
        break;
      case 'dark':
        updateAppearance('system');
        break;
      case 'system':
        updateAppearance('light');
        break;
      default:
        updateAppearance('light');
    }
  };

  const getCurrentIcon = () => {
    switch (appearance) {
      case 'dark':
        return <Moon className="h-4 w-4" />;
      case 'light':
        return <Sun className="h-4 w-4" />;
      default:
        return <Monitor className="h-4 w-4" />;
    }
  };

  const getCurrentLabel = () => {
    switch (appearance) {
      case 'dark':
        return 'Dark';
      case 'light':
        return 'Light';
      default:
        return 'System';
    }
  };

  if (variant === 'button' && showLabel) {
    return (
      <Button
        variant="ghost"
        onClick={handleToggle}
        className={`flex items-center gap-2 ${className}`}
      >
        {getCurrentIcon()}
        <span className="text-sm">{getCurrentLabel()}</span>
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      className={`h-9 w-9 rounded-md ${className}`}
      title={`Current theme: ${getCurrentLabel()}. Click to cycle themes.`}
    >
      {getCurrentIcon()}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
