# Fitness App

## Current State
New project. No existing backend or frontend code.

## Requested Changes (Diff)

### Add
- Workout tracker: users can log workouts with exercise name, sets, reps, and weight
- Daily step counter / activity log
- Workout history: list of past workouts sorted by date
- Basic stats dashboard: total workouts, current week summary
- Exercise library: predefined list of common exercises
- User can add custom exercises

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
- Data types: Workout (id, date, exercises), Exercise (name, sets, reps, weight), StepLog (date, steps)
- APIs:
  - addWorkout(workout) -> WorkoutId
  - getWorkouts() -> [Workout]
  - deleteWorkout(id) -> Bool
  - logSteps(date, steps) -> ()
  - getSteps(date) -> Nat
  - getStats() -> Stats (total workouts, this week count, total steps)

### Frontend
- Home/Dashboard: today's summary (steps, workouts), quick-add workout button
- Workout Logger: form to add a new workout session with exercises
- Workout History: scrollable list of past workouts with date and exercise summary
- Stats: weekly workout count, total workouts, step totals
- Navigation: bottom tab bar with Home, Log, History, Stats tabs
