import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, BookMarked } from "lucide-react";

export function TopNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isHadith = pathname.startsWith("/hadith");

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="flex justify-center py-2.5">
        <div className="flex items-center gap-1 rounded-full bg-secondary p-1">
          <Link
            to="/quran"
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              isHadith
                ? "text-muted-foreground hover:text-foreground"
                : "bg-primary text-primary-foreground"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Qur&apos;an
          </Link>
          <Link
            to="/hadith"
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              isHadith
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BookMarked className="h-4 w-4" />
            Hadith
          </Link>
        </div>
      </div>
    </header>
  );
}
