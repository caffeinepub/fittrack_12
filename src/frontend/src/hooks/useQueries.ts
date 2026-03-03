import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Exercise, StepsEntry, WorkoutSession } from "../backend.d";
import { useActor } from "./useActor";

// ─── Query keys ──────────────────────────────────────────────
export const queryKeys = {
  workouts: ["workouts"] as const,
  stepsEntries: ["stepsEntries"] as const,
  stepsForDate: (date: string) => ["steps", date] as const,
};

// ─── Workouts ─────────────────────────────────────────────────
export function useGetAllWorkouts() {
  const { actor, isFetching } = useActor();
  return useQuery<WorkoutSession[]>({
    queryKey: queryKeys.workouts,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllWorkouts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLogWorkout() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      exercises,
      note,
    }: {
      exercises: Exercise[];
      note: string | null;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.logWorkout(exercises, note);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workouts });
    },
  });
}

export function useDeleteWorkout() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteWorkout(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workouts });
    },
  });
}

// ─── Steps ────────────────────────────────────────────────────
export function useGetAllStepsEntries() {
  const { actor, isFetching } = useActor();
  return useQuery<StepsEntry[]>({
    queryKey: queryKeys.stepsEntries,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStepsEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLogSteps() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      date,
      steps,
    }: {
      date: string;
      steps: bigint;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.logSteps(date, steps);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stepsEntries });
    },
  });
}

// ─── Helpers ──────────────────────────────────────────────────

/** Format a nanosecond bigint timestamp to a readable date string */
export function formatTimestamp(nanos: bigint): string {
  const ms = Number(nanos / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Format nanosecond timestamp to time string */
export function formatTime(nanos: bigint): string {
  const ms = Number(nanos / 1_000_000n);
  return new Date(ms).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Get ISO date string for today */
export function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

/** Get ISO date strings for the current week (Mon–Sun) */
export function getCurrentWeekDates(): string[] {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sun
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7));

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().split("T")[0];
  });
}

/** Count workouts in the current week */
export function countWorkoutsThisWeek(workouts: WorkoutSession[]): number {
  const weekDates = getCurrentWeekDates();
  return workouts.filter((w) => {
    const ms = Number(w.timestamp / 1_000_000n);
    const date = new Date(ms).toISOString().split("T")[0];
    return weekDates.includes(date);
  }).length;
}

/** Format step count with commas */
export function formatSteps(steps: bigint | number): string {
  return Number(steps).toLocaleString("en-US");
}
