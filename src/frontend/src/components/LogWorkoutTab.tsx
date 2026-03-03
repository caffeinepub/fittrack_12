import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, Dumbbell, Loader2, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Exercise } from "../backend.d";
import { useLogWorkout } from "../hooks/useQueries";

interface ExerciseRow {
  id: string;
  name: string;
  sets: string;
  reps: string;
  weight: string;
}

function makeRow(): ExerciseRow {
  return { id: crypto.randomUUID(), name: "", sets: "", reps: "", weight: "" };
}

const PRESETS = [
  "Bench Press",
  "Squat",
  "Deadlift",
  "Pull-Up",
  "Push-Up",
  "Overhead Press",
  "Row",
  "Curl",
];

export function LogWorkoutTab() {
  const [exercises, setExercises] = useState<ExerciseRow[]>([makeRow()]);
  const [note, setNote] = useState("");
  const [showPresets, setShowPresets] = useState<string | null>(null);
  const logMutation = useLogWorkout();

  const updateExercise = (
    id: string,
    field: keyof ExerciseRow,
    value: string,
  ) => {
    setExercises((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    );
  };

  const addExercise = () => {
    setExercises((prev) => [...prev, makeRow()]);
  };

  const removeExercise = (id: string) => {
    setExercises((prev) =>
      prev.length > 1 ? prev.filter((e) => e.id !== id) : prev,
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const invalid = exercises.find(
      (ex) => !ex.name.trim() || !ex.sets || !ex.reps || !ex.weight,
    );
    if (invalid) {
      toast.error("Fill in all fields for each exercise");
      return;
    }

    const payload: Exercise[] = exercises.map((ex) => ({
      name: ex.name.trim(),
      sets: BigInt(Number.parseInt(ex.sets, 10) || 0),
      reps: BigInt(Number.parseInt(ex.reps, 10) || 0),
      weight: BigInt(Math.round(Number.parseFloat(ex.weight) || 0)),
    }));

    try {
      await logMutation.mutateAsync({
        exercises: payload,
        note: note.trim() || null,
      });
      toast.success("Workout logged!");
      setExercises([makeRow()]);
      setNote("");
    } catch {
      toast.error("Failed to log workout");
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
          <Dumbbell className="w-5 h-5 text-lime" />
          <h1 className="font-display text-2xl font-black">Log Workout</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Add your exercises and hit save.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Exercise rows */}
        <AnimatePresence initial={false}>
          {exercises.map((ex, index) => (
            <motion.div
              key={ex.id}
              initial={{ opacity: 0, height: 0, y: -8 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -8 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="rounded-xl bg-surface overflow-hidden"
            >
              <div className="p-4">
                {/* Row header */}
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs text-lime uppercase tracking-widest">
                    Exercise {index + 1}
                  </span>
                  {exercises.length > 1 && (
                    <button
                      data-ocid={`log.remove_exercise.button.${index + 1}`}
                      type="button"
                      onClick={() => removeExercise(ex.id)}
                      className="w-7 h-7 rounded-md bg-destructive/10 hover:bg-destructive/20 flex items-center justify-center transition-colors text-destructive"
                      aria-label="Remove exercise"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Exercise name */}
                <div className="mb-3">
                  <div className="relative">
                    <Input
                      data-ocid={`log.exercise.input.${index + 1}`}
                      placeholder="Exercise name (e.g. Bench Press)"
                      value={ex.name}
                      onChange={(e) => {
                        updateExercise(ex.id, "name", e.target.value);
                        setShowPresets(null);
                      }}
                      onFocus={() => setShowPresets(ex.id)}
                      onBlur={() => setTimeout(() => setShowPresets(null), 150)}
                      className="bg-surface-raised border-border text-foreground h-10 pr-8"
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPresets(showPresets === ex.id ? null : ex.id)
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <AnimatePresence>
                      {showPresets === ex.id && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full mt-1 left-0 right-0 z-50 bg-popover border border-border rounded-lg shadow-card overflow-hidden"
                        >
                          {PRESETS.map((p) => (
                            <button
                              key={p}
                              type="button"
                              onMouseDown={() => {
                                updateExercise(ex.id, "name", p);
                                setShowPresets(null);
                              }}
                              className="w-full text-left px-3 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                            >
                              {p}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Sets / Reps / Weight */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col gap-1">
                    <Label className="text-[10px] font-mono uppercase tracking-wide text-muted-foreground">
                      Sets
                    </Label>
                    <Input
                      data-ocid={`log.sets.input.${index + 1}`}
                      type="number"
                      min="1"
                      placeholder="3"
                      value={ex.sets}
                      onChange={(e) =>
                        updateExercise(ex.id, "sets", e.target.value)
                      }
                      className="bg-surface-raised border-border text-foreground text-sm h-10 text-center"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label className="text-[10px] font-mono uppercase tracking-wide text-muted-foreground">
                      Reps
                    </Label>
                    <Input
                      data-ocid={`log.reps.input.${index + 1}`}
                      type="number"
                      min="1"
                      placeholder="10"
                      value={ex.reps}
                      onChange={(e) =>
                        updateExercise(ex.id, "reps", e.target.value)
                      }
                      className="bg-surface-raised border-border text-foreground text-sm h-10 text-center"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label className="text-[10px] font-mono uppercase tracking-wide text-muted-foreground">
                      kg
                    </Label>
                    <Input
                      data-ocid={`log.weight.input.${index + 1}`}
                      type="number"
                      min="0"
                      placeholder="60"
                      value={ex.weight}
                      onChange={(e) =>
                        updateExercise(ex.id, "weight", e.target.value)
                      }
                      className="bg-surface-raised border-border text-foreground text-sm h-10 text-center"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Add Exercise */}
        <button
          data-ocid="log.add_exercise.button"
          type="button"
          onClick={addExercise}
          className="flex items-center justify-center gap-2 w-full h-11 rounded-xl border border-dashed border-lime/40 text-lime text-sm font-semibold hover:bg-lime/5 hover:border-lime/70 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          Add Exercise
        </button>

        {/* Note */}
        <div className="rounded-xl bg-surface p-4">
          <Label className="text-xs font-mono uppercase tracking-wide text-muted-foreground mb-2 block">
            Session Note (optional)
          </Label>
          <Textarea
            data-ocid="log.note.textarea"
            placeholder="e.g. Felt strong today, increased bench by 5kg…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="bg-surface-raised border-border text-foreground resize-none text-sm min-h-[80px]"
            rows={3}
          />
        </div>

        {/* Submit */}
        <Button
          data-ocid="log.submit_button"
          type="submit"
          disabled={logMutation.isPending}
          className="w-full h-14 font-display text-lg font-black bg-lime text-background hover:bg-lime/90 rounded-xl shadow-lime transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
        >
          {logMutation.isPending ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving…
            </>
          ) : (
            "Save Workout"
          )}
        </Button>
      </form>
    </div>
  );
}
