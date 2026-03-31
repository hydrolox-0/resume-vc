import { Moon, Sun } from "lucide-react";
import { Button } from "../ui/button";
import { useTheme } from "../../hooks/useTheme";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="opacity-80 transition-opacity hover:opacity-100"
    >
      {theme === "dark" ? <Sun /> : <Moon />}
    </Button>
  );
}
