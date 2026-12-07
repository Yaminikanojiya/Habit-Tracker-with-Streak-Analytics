
import { useState, useEffect } from "react";

// Get date in YYYY-MM-DD format for future streak calculations
function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Get a readable date for the dashboard
function getTodayDate() {
  const today = new Date();

  return today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function App() {
  const [habits, setHabits] = useState(() => {
    const savedHabits = localStorage.getItem("habits");

    return savedHabits
      ? JSON.parse(savedHabits)
      : [
          { id: 1, name: "Morning Exercise", completed: false },
          { id: 2, name: "Reading", completed: false },
          { id: 3, name: "Drink 2L Water", completed: false }
        ];
  });

  useEffect(() => {
    localStorage.setItem("habits", JSON.stringify(habits));
  }, [habits]);

  const [newHabit, setNewHabit] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  // Add Habit
  function addHabit() {
    if (newHabit.trim() === "") return;

    const habit = {
      id: Date.now(),
      name: newHabit.trim(),
      completed: false
    };

    setHabits([...habits, habit]);
    setNewHabit("");
  }

  // Complete Habit
  function toggleHabit(id) {
    setHabits(
      habits.map((habit) =>
        habit.id === id
          ? { ...habit, completed: !habit.completed }
          : habit
      )
    );
  }

  // Delete Habit
  function deleteHabit(id) {
    setHabits(habits.filter((habit) => habit.id !== id));
  }

  // Start Editing
  function startEdit(habit) {
    setEditingId(habit.id);
    setEditText(habit.name);
  }

  // Save Edited Habit
  function saveEdit(id) {
    if (editText.trim() === "") return;

    setHabits(
      habits.map((habit) =>
        habit.id === id
          ? { ...habit, name: editText.trim() }
          : habit
      )
    );

    setEditingId(null);
    setEditText("");
  }

  // Progress Calculation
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

      {/* Today's Date */}
      <h2>{getTodayDate()}</h2>

      <input
        type="text"
        placeholder="Enter your habit"
        value={newHabit}
        onChange={(e) => setNewHabit(e.target.value)}
      />

      <button onClick={addHabit}>Add Habit</button>

      <h2>My Habits</h2>

      {habits.map((habit) => (
        <div key={habit.id}>
          <input
            type="checkbox"
            checked={habit.completed}
            onChange={() => toggleHabit(habit.id)}
          />

          {editingId === habit.id ? (
            <>
              <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
              />

              <button onClick={() => saveEdit(habit.id)}>
                Save
              </button>

              <button onClick={() => setEditingId(null)}>
                Cancel
              </button>
            </>
          ) : (
            <>
              <span
                style={{
                  textDecoration: habit.completed
                    ? "line-through"
                    : "none"
                }}
              >
                {habit.name}
              </span>

              <button
                className="edit-btn"
                onClick={() => startEdit(habit)}
              >
                Edit
              </button>

              <button
                className="delete-btn"
                onClick={() => deleteHabit(habit.id)}
              >
                Delete
              </button>
            </>
          )}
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

