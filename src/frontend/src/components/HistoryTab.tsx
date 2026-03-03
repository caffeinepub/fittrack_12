import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Loader2,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { WorkoutSession } from "../backend.d";
import {
  formatTime,
  formatTimestamp,
  useDeleteWorkout,
  useGetAllWorkouts,
} from "../hooks/useQueries";

function WorkoutCard({
  workout,
  index,
  onDelete,
  isDeleting,
}: {
  workout: WorkoutSession;
  index: number;
  onDelete: (id: bigint) => void;
  isDeleting: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const totalReps = workout.exercises.reduce(
    (sum, ex) => sum + Number(ex.sets) * Number(ex.reps),
    0,
  );
  const totalVolume = workout.exercises.reduce(
    (sum, ex) => sum + Number(ex.sets) * Number(ex.reps) * Number(ex.weight),
    0,
  );

  return (
    <motion.div
      data-ocid={`history.item.${index}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="rounded-xl bg-surface overflow-hidden"
    >
      {/* Header row */}
      <div className="flex items-start gap-3 p-4">
        <div className="w-10 h-10 rounded-lg bg-lime/10 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Dumbbell className="w-4 h-4 text-lime" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-foreground text-sm leading-snug">
                {workout.exercises.length} exercise
                {workout.exercises.length !== 1 ? "s" : ""}
              </p>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                {formatTimestamp(workout.timestamp)} ·{" "}
                {formatTime(workout.timestamp)}
              </p>
            </div>
            <Button
              data-ocid={`history.delete_button.${index}`}
              variant="ghost"
              size="icon"
              onClick={() => onDelete(workout.id)}
              disabled={isDeleting}
              className="w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex-shrink-0 transition-colors"
              aria-label="Delete workout"
            >
              {isDeleting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
            </Button>
          </div>

          {/* Stats row */}
          <div className="flex gap-3 mt-2">
            <span className="text-xs font-mono text-lime">
              {totalReps} reps
            </span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs font-mono text-muted-foreground">
              {totalVolume.toLocaleString()} kg vol
            </span>
          </div>

          {workout.note && (
            <p className="text-xs text-muted-foreground italic mt-1.5 truncate">
              "{workout.note}"
            </p>
          )}
        </div>
      </div>

      {/* Expand toggle */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-center gap-1.5 py-2 border-t border-border text-xs text-muted-foreground hover:text-foreground hover:bg-surface-raised transition-colors"
      >
        {expanded ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" /> Hide details
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" /> Show details
          </>
        )}
      </button>

      {/* Expanded exercise details */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 border-t border-border">
              <div className="pt-3 flex flex-col gap-2">
                {/* Table header */}
                <div className="grid grid-cols-4 gap-2 px-2">
                  <span className="text-[10px] font-mono uppercase tracking-wide text-muted-foreground col-span-2">
                    Exercise
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wide text-muted-foreground text-center">
                    Sets×Reps
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wide text-muted-foreground text-right">
                    Weight
                  </span>
                </div>
                {workout.exercises.map((ex, i) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: exercise list within a workout, index is stable for render
                    key={i}
                    className="grid grid-cols-4 gap-2 px-2 py-2 rounded-lg bg-surface-raised"
                  >
                    <span className="text-sm font-medium text-foreground col-span-2 truncate">
                      {ex.name}
                    </span>
                    <span className="text-sm font-mono text-lime text-center">
                      {ex.sets.toString()}×{ex.reps.toString()}
                    </span>
                    <span className="text-sm font-mono text-muted-foreground text-right">
                      {ex.weight.toString()}kg
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function HistoryTab() {
  const workoutsQuery = useGetAllWorkouts();
  const deleteMutation = useDeleteWorkout();
  const [deletingId, setDeletingId] = useState<bigint | null>(null);

  const workouts = [...(workoutsQuery.data ?? [])].sort((a, b) =>
    Number(b.timestamp - a.timestamp),
  );

  const handleDelete = async (id: bigint) => {
    setDeletingId(id);
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Workout deleted");
    } catch {
      toast.error("Failed to delete workout");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-5 px-4 py-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <Calendar className="w-5 h-5 text-lime" />
          <h1 className="font-display text-2xl font-black">History</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          {workouts.length > 0
            ? `${workouts.length} workout${workouts.length !== 1 ? "s" : ""} logged`
            : "Your workout history"}
        </p>
      </motion.div>

      {/* Loading */}
      {workoutsQuery.isLoading && (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!workoutsQuery.isLoading && workouts.length === 0 && (
        <motion.div
          data-ocid="history.empty_state"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center justify-center py-16 rounded-xl bg-surface text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-lime/10 flex items-center justify-center mb-4">
            <Dumbbell className="w-7 h-7 text-lime/60" />
          </div>
          <p className="font-display text-lg font-bold text-foreground">
            No workouts yet
          </p>
          <p className="text-sm text-muted-foreground mt-1 max-w-[200px]">
            Log your first workout to see it here
          </p>
        </motion.div>
      )}

      {/* Workout list */}
      {!workoutsQuery.isLoading && workouts.length > 0 && (
        <div data-ocid="history.list" className="flex flex-col gap-3">
          <AnimatePresence mode="popLayout">
            {workouts.map((workout, index) => (
              <WorkoutCard
                key={workout.id.toString()}
                workout={workout}
                index={index + 1}
                onDelete={handleDelete}
                isDeleting={deletingId === workout.id}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
