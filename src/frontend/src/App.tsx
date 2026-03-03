import { Toaster } from "@/components/ui/sonner";
import { BarChart3, Clock, Dumbbell, Home } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { HistoryTab } from "./components/HistoryTab";
import { HomeTab } from "./components/HomeTab";
import { LogWorkoutTab } from "./components/LogWorkoutTab";
import { StatsTab } from "./components/StatsTab";

type TabId = "home" | "log" | "history" | "stats";

const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "log", label: "Log", icon: Dumbbell },
  { id: "history", label: "History", icon: Clock },
  { id: "stats", label: "Stats", icon: BarChart3 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("home");

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      {/* App bar */}
      <header className="flex-shrink-0 flex items-center justify-between px-4 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-lime flex items-center justify-center">
            <Dumbbell className="w-4 h-4 text-background" />
          </span>
          <h1 className="font-display text-lg font-black text-foreground">
            FitTrack<span className="text-lime">.</span>
          </h1>
        </div>
        <div className="font-mono text-xs text-muted-foreground">
          {new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-nav">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
          >
            {activeTab === "home" && (
              <HomeTab onNavigateToLog={() => setActiveTab("log")} />
            )}
            {activeTab === "log" && <LogWorkoutTab />}
            {activeTab === "history" && <HistoryTab />}
            {activeTab === "stats" && <StatsTab />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom tab bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 flex items-stretch bg-surface border-t border-border"
        style={{
          height: "calc(var(--nav-height) + env(safe-area-inset-bottom, 0px))",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              data-ocid={`nav.${tab.id}.tab`}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex-1 flex flex-col items-center justify-center gap-0.5 relative
                transition-all duration-200
                ${isActive ? "text-lime" : "text-muted-foreground hover:text-foreground"}
              `}
              aria-label={tab.label}
              aria-current={isActive ? "page" : undefined}
            >
              {/* Active indicator */}
              {isActive && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute top-0 left-3 right-3 h-0.5 bg-lime rounded-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon
                className={`w-5 h-5 transition-all duration-200 ${isActive ? "scale-110" : "scale-100"}`}
                strokeWidth={isActive ? 2.5 : 1.75}
              />
              <span
                className={`text-[10px] font-mono tracking-wide transition-all duration-200 ${isActive ? "font-bold" : "font-normal"}`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      <Toaster
        theme="dark"
        toastOptions={{
          classNames: {
            toast: "bg-surface border-border text-foreground",
            title: "font-semibold",
          },
        }}
      />

      {/* Footer */}
      <footer className="sr-only">
        <p>
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            rel="noopener noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
