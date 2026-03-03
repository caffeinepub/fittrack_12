import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Exercise {
    weight: bigint;
    name: string;
    reps: bigint;
    sets: bigint;
}
export interface StepsEntry {
    date: string;
    steps: bigint;
}
export interface WorkoutSession {
    id: bigint;
    note?: string;
    exercises: Array<Exercise>;
    timestamp: bigint;
}
export interface backendInterface {
    deleteWorkout(id: bigint): Promise<void>;
    getAllStepsEntries(): Promise<Array<StepsEntry>>;
    getAllWorkouts(): Promise<Array<WorkoutSession>>;
    getStepsForDate(date: string): Promise<bigint>;
    getWorkout(id: bigint): Promise<WorkoutSession>;
    logSteps(date: string, stepsCount: bigint): Promise<void>;
    logWorkout(exercises: Array<Exercise>, note: string | null): Promise<bigint>;
}
