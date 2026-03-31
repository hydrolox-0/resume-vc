import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

export default function TopNav() {
  return (
    <header className="border-b border-border bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
        <Link to="/dashboard" className="font-heading text-sm font-semibold">
          ResumeOps
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
