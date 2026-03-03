import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Dumbbell, Footprints, Loader2, TrendingUp, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  countWorkoutsThisWeek,
  formatSteps,
  todayISO,
  useGetAllStepsEntries,
  useGetAllWorkouts,
  useLogSteps,
} from "../hooks/useQueries";

interface HomeTabProps {
  onNavigateToLog: () => void;
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" as const },
  },
};

export function HomeTab({ onNavigateToLog }: HomeTabProps) {
  const today = todayISO();
  const [stepsDate, setStepsDate] = useState(today);
  const [stepsValue, setStepsValue] = useState("");

  const workoutsQuery = useGetAllWorkouts();
  const stepsQuery = useGetAllStepsEntries();
  const logStepsMutation = useLogSteps();

  const workouts = workoutsQuery.data ?? [];
  const stepsEntries = stepsQuery.data ?? [];
  const thisWeekCount = countWorkoutsThisWeek(workouts);

  const todayStepsEntry = stepsEntries.find((e) => e.date === today);
  const todaySteps = todayStepsEntry ? Number(todayStepsEntry.steps) : 0;

  const DAILY_GOAL = 10000;
  const stepsPercent = Math.min(
    100,
    Math.round((todaySteps / DAILY_GOAL) * 100),
  );

  const handleLogSteps = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number.parseInt(stepsValue, 10);
    if (!stepsValue || Number.isNaN(n) || n < 0) {
      toast.error("Enter a valid step count");
      return;
    }
    try {
      await logStepsMutation.mutateAsync({ date: stepsDate, steps: BigInt(n) });
      toast.success(`Logged ${formatSteps(n)} steps for ${stepsDate}`);
      setStepsValue("");
    } catch {
      toast.error("Failed to log steps");
    }
  };

  const isLoading = workoutsQuery.isLoading || stepsQuery.isLoading;

  return (
    <div className="flex flex-col gap-6 px-4 py-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl bg-surface"
        style={{
          backgroundImage:
            "url('/assets/generated/fitness-hero-bg.dim_1200x400.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/50 to-background/90" />
        <div className="relative z-10 px-5 py-7">
          <p className="font-mono text-xs uppercase tracking-widest text-lime mb-1">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
          <h1 className="font-display text-3xl font-black text-foreground leading-none">
            Let's crush it<span className="text-lime">.</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your progress, stay consistent.
          </p>
        </div>
      </motion.div>

      {/* Stat cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 gap-3"
        >
          {/* Today steps */}
          <motion.div
            variants={item}
            className="relative overflow-hidden rounded-xl bg-surface p-4"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-lg bg-lime/10 flex items-center justify-center">
                <Footprints className="w-4 h-4 text-lime" />
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                {stepsPercent}%
              </span>
            </div>
            <p className="font-display text-2xl font-black text-foreground">
              {formatSteps(todaySteps)}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              today's steps
            </p>
            {/* Progress bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-border">
              <motion.div
                className="h-full bg-lime"
                initial={{ width: 0 }}
                animate={{ width: `${stepsPercent}%` }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
              />
            </div>
          </motion.div>

          {/* This week workouts */}
          <motion.div
            variants={item}
            className="relative overflow-hidden rounded-xl bg-surface p-4"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-lg bg-lime/10 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-lime" />
              </div>
            </div>
            <p className="font-display text-2xl font-black text-foreground">
              {thisWeekCount}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              workouts this week
            </p>
            <div className="flex gap-1 mt-3">
              {(["M", "T", "W", "T", "F", "S", "S"] as const).map((day, i) => {
                const today_ = new Date();
                const dayOfWeek = today_.getDay();
                const mondayOffset = (dayOfWeek + 6) % 7;
                const isToday = i === mondayOffset;
                const isPast = i <= mondayOffset;
                return (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: static day-of-week grid, order never changes
                    key={i}
                    className={`flex-1 h-5 rounded-sm flex items-center justify-center text-[9px] font-mono font-bold
                      ${isToday ? "bg-lime text-background" : isPast ? "bg-surface-raised text-muted-foreground" : "bg-surface-raised/50 text-muted-foreground/40"}`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Start Workout CTA */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.35 }}
      >
        <Button
          data-ocid="home.start_workout.button"
          onClick={onNavigateToLog}
          className="w-full h-14 font-display text-lg font-black bg-lime text-background hover:bg-lime/90 shadow-lime rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Zap className="w-5 h-5 mr-2 fill-background" />
          Start Workout
        </Button>
      </motion.div>

      {/* Log Steps */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.35 }}
        className="rounded-xl bg-surface p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Footprints className="w-4 h-4 text-lime" />
          <h2 className="font-display font-bold text-base">Log Steps</h2>
        </div>
        <form onSubmit={handleLogSteps} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="steps-date"
                className="text-xs text-muted-foreground font-mono uppercase tracking-wide"
              >
                Date
              </Label>
              <Input
                id="steps-date"
                type="date"
                value={stepsDate}
                onChange={(e) => setStepsDate(e.target.value)}
                className="bg-surface-raised border-border text-foreground text-sm h-10"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="steps-count"
                className="text-xs text-muted-foreground font-mono uppercase tracking-wide"
              >
                Steps
              </Label>
              <Input
                id="steps-count"
                data-ocid="home.steps.input"
                type="number"
                min="0"
                placeholder="8,000"
                value={stepsValue}
                onChange={(e) => setStepsValue(e.target.value)}
                className="bg-surface-raised border-border text-foreground text-sm h-10"
              />
            </div>
          </div>
          <Button
            data-ocid="home.steps.submit_button"
            type="submit"
            disabled={logStepsMutation.isPending}
            className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg font-semibold"
          >
            {logStepsMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Logging…
              </>
            ) : (
              "Log Steps"
            )}
          </Button>
        </form>
      </motion.div>

      {/* Recent workouts preview */}
      {!isLoading && workouts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.35 }}
          className="rounded-xl bg-surface p-5"
        >
          <div className="flex items-center gap-2 mb-3">
            <Dumbbell className="w-4 h-4 text-lime" />
            <h2 className="font-display font-bold text-base">
              Recent Workouts
            </h2>
          </div>
          <div className="flex flex-col gap-2">
            {[...workouts]
              .sort((a, b) => Number(b.timestamp - a.timestamp))
              .slice(0, 3)
              .map((w) => {
                const ms = Number(w.timestamp / 1_000_000n);
                const date = new Date(ms);
                return (
                  <div
                    key={w.id.toString()}
                    className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-surface-raised"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {w.exercises.length} exercise
                        {w.exercises.length !== 1 ? "s" : ""}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {date.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-lime">
                      {w.exercises.reduce(
                        (s, e) => s + Number(e.sets) * Number(e.reps),
                        0,
                      )}{" "}
                      reps
                    </span>
                  </div>
                );
              })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
