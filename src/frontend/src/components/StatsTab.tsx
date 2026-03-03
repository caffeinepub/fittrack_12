import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart3,
  Calendar,
  Dumbbell,
  Footprints,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import {
  countWorkoutsThisWeek,
  formatSteps,
  useGetAllStepsEntries,
  useGetAllWorkouts,
} from "../hooks/useQueries";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: "easeOut" as const },
  },
};

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  highlight,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <motion.div
      variants={item}
      className={`rounded-xl p-4 flex flex-col gap-2 ${highlight ? "bg-lime/10 border border-lime/20" : "bg-surface"}`}
    >
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center ${highlight ? "bg-lime/20" : "bg-surface-raised"}`}
      >
        <Icon
          className={`w-4 h-4 ${highlight ? "text-lime" : "text-muted-foreground"}`}
        />
      </div>
      <div>
        <p
          className={`font-display text-2xl font-black leading-none ${highlight ? "text-lime" : "text-foreground"}`}
        >
          {value}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
        {sub && (
          <p className="text-xs font-mono text-muted-foreground/70 mt-1">
            {sub}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export function StatsTab() {
  const workoutsQuery = useGetAllWorkouts();
  const stepsQuery = useGetAllStepsEntries();

  const workouts = workoutsQuery.data ?? [];
  const stepsEntries = stepsQuery.data ?? [];
  const isLoading = workoutsQuery.isLoading || stepsQuery.isLoading;

  const totalWorkouts = workouts.length;
  const thisWeek = countWorkoutsThisWeek(workouts);
  const totalSteps = stepsEntries.reduce((sum, e) => sum + Number(e.steps), 0);
  const totalExercises = workouts.reduce(
    (sum, w) => sum + w.exercises.length,
    0,
  );
  const totalReps = workouts.reduce(
    (sum, w) =>
      sum +
      w.exercises.reduce((s, e) => s + Number(e.sets) * Number(e.reps), 0),
    0,
  );

  const sortedSteps = [...stepsEntries].sort((a, b) =>
    b.date.localeCompare(a.date),
  );

  const bestDay = stepsEntries.reduce(
    (best, e) => (Number(e.steps) > Number(best.steps) ? e : best),
    stepsEntries[0] ?? { steps: 0n, date: "-" },
  );

  return (
    <div data-ocid="stats.section" className="flex flex-col gap-5 px-4 py-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <BarChart3 className="w-5 h-5 text-lime" />
          <h1 className="font-display text-2xl font-black">Stats</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Your fitness overview at a glance.
        </p>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 gap-3"
        >
          <StatCard
            icon={Dumbbell}
            label="total workouts"
            value={totalWorkouts}
            highlight
          />
          <StatCard
            icon={TrendingUp}
            label="this week"
            value={thisWeek}
            sub="workouts"
          />
          <StatCard
            icon={Footprints}
            label="all-time steps"
            value={formatSteps(totalSteps)}
          />
          <StatCard
            icon={BarChart3}
            label="total exercises"
            value={totalExercises}
            sub={`${totalReps.toLocaleString()} reps total`}
          />
        </motion.div>
      )}

      {/* Best day */}
      {!isLoading && stepsEntries.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}
          className="rounded-xl bg-surface p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-lime" />
            <h2 className="font-display font-bold text-sm">Best Day</h2>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm text-muted-foreground">
              {bestDay.date}
            </span>
            <span className="font-display text-xl font-black text-lime">
              {formatSteps(bestDay.steps)} steps
            </span>
          </div>
        </motion.div>
      )}

      {/* Steps history */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.3 }}
        className="rounded-xl bg-surface overflow-hidden"
      >
        <div className="flex items-center gap-2 p-4 pb-3 border-b border-border">
          <Calendar className="w-4 h-4 text-lime" />
          <h2 className="font-display font-bold text-sm">Step History</h2>
          <span className="ml-auto font-mono text-xs text-muted-foreground">
            {sortedSteps.length} entries
          </span>
        </div>

        {isLoading && (
          <div className="p-4 flex flex-col gap-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 rounded-lg" />
            ))}
          </div>
        )}

        {!isLoading && sortedSteps.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-sm text-muted-foreground">No step entries yet</p>
          </div>
        )}

        {!isLoading && sortedSteps.length > 0 && (
          <div className="p-3 flex flex-col gap-1.5 max-h-80 overflow-y-auto">
            {sortedSteps.map((entry, i) => {
              const GOAL = 10000;
              const pct = Math.min(
                100,
                Math.round((Number(entry.steps) / GOAL) * 100),
              );
              return (
                <div
                  key={entry.date}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-surface-raised"
                >
                  <span className="font-mono text-xs text-muted-foreground w-24 flex-shrink-0">
                    {entry.date}
                  </span>
                  <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-lime rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{
                        duration: 0.5,
                        delay: i * 0.03,
                        ease: "easeOut",
                      }}
                    />
                  </div>
                  <span className="font-mono text-sm font-bold text-foreground w-20 text-right flex-shrink-0">
                    {formatSteps(entry.steps)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
