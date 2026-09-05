import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";

export function TopNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="flex justify-center py-2.5">
        <div className="flex items-center gap-1 rounded-full bg-secondary p-1">
          <Link
            to="/quran"
            className="flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground transition-colors"
          >
            <BookOpen className="h-4 w-4" />
            Qur&apos;an
          </Link>
        </div>
      </div>
    </header>
  );
}
