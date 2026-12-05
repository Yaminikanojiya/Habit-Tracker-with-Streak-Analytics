
import { useState } from "react";

function App() {

  const [habits, setHabits] = useState([
    {
      id: 1,
      name: "Morning Exercise",
      completed: false
    },
    {
      id: 2,
      name: "Reading",
      completed: false
    },
    {
      id: 3,
      name: "Drink 2L Water",
      completed: false
    }
  ]);

  const [newHabit, setNewHabit] = useState("");

  // Add a new habit
  function addHabit() {
    if (newHabit.trim() === "") {
      return;
    }

    const habit = {
      id: Date.now(),
      name: newHabit,
      completed: false
    };

    setHabits([...habits, habit]);
    setNewHabit("");
  }

  // Toggle habit completion
  function toggleHabit(id) {
    setHabits(
      habits.map((habit) =>
        habit.id === id
          ? { ...habit, completed: !habit.completed }
          : habit
      )
    );
  }

  // Calculate completion percentage
  const completedCount = habits.filter(
    (habit) => habit.completed
  ).length;

  const percentage =
    habits.length === 0
      ? 0
      : Math.round((completedCount / habits.length) * 100);

  return (
    <div>
      <h1>My Habit Tracker</h1>

      <input
        type="text"
        placeholder="Enter your habit"
        value={newHabit}
        onChange={(e) => setNewHabit(e.target.value)}
      />

      <button onClick={addHabit}>
        Add Habit
      </button>

      <h2>My Habits</h2>

      {habits.map((habit) => (
        <div key={habit.id}>

          <input
            type="checkbox"
            checked={habit.completed}
            onChange={() => toggleHabit(habit.id)}
          />

          <span
            style={{
              textDecoration: habit.completed
                ? "line-through"
                : "none"
            }}
          >
            {habit.name}
          </span>

        </div>
      ))}

      <h2>Daily Progress: {percentage}%</h2>

      <p>
        Completed {completedCount} out of {habits.length} habits
      </p>

    </div>
  );
}

export default App;
