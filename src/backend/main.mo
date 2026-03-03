import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Iter "mo:core/Iter";

actor {
  // Types
  type Exercise = {
    name : Text;
    sets : Nat;
    reps : Nat;
    weight : Nat;
  };

  module Exercise {
    public func compare(exercise1 : Exercise, exercise2 : Exercise) : Order.Order {
      switch (Text.compare(exercise1.name, exercise2.name)) {
        case (#equal) { #less };
        case (order) { order };
      };
    };
  };

  type WorkoutSession = {
    id : Nat;
    timestamp : Int;
    exercises : [Exercise];
    note : ?Text;
  };

  module WorkoutSession {
    public func compare(session1 : WorkoutSession, session2 : WorkoutSession) : Order.Order {
      Int.compare(session2.timestamp, session1.timestamp);
    };
  };

  type StepsEntry = {
    date : Text;
    steps : Nat;
  };

  module StepsEntry {
    public func compare(entry1 : StepsEntry, entry2 : StepsEntry) : Order.Order {
      Text.compare(entry1.date, entry2.date);
    };
  };

  // Data stores
  let workouts = Map.empty<Nat, WorkoutSession>();
  let steps = Map.empty<Text, Nat>();

  // Persistent counters
  var nextWorkoutId = 0;

  // Public functions
  public shared ({ caller }) func logWorkout(exercises : [Exercise], note : ?Text) : async Nat {
    let id = nextWorkoutId;
    let timestamp = Time.now();

    let workout : WorkoutSession = {
      id;
      timestamp;
      exercises;
      note;
    };

    workouts.add(id, workout);
    nextWorkoutId += 1;
    id;
  };

  public shared ({ caller }) func logSteps(date : Text, stepsCount : Nat) : async () {
    steps.add(date, stepsCount);
  };

  public query ({ caller }) func getAllWorkouts() : async [WorkoutSession] {
    workouts.values().toArray().sort();
  };

  public query ({ caller }) func getStepsForDate(date : Text) : async Nat {
    switch (steps.get(date)) {
      case (null) { 0 };
      case (?count) { count };
    };
  };

  public shared ({ caller }) func deleteWorkout(id : Nat) : async () {
    if (not workouts.containsKey(id)) {
      Runtime.trap("Workout does not exist and cannot be deleted");
    };
    workouts.remove(id);
  };

  public query ({ caller }) func getWorkout(id : Nat) : async WorkoutSession {
    switch (workouts.get(id)) {
      case (?session) { session };
      case (null) { Runtime.trap("Workout not found.") };
    };
  };

  public query ({ caller }) func getAllStepsEntries() : async [StepsEntry] {
    steps.entries().toArray().map(func((date, steps)) { { date; steps } });
  };
};
