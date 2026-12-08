
import { useState, useEffect } from "react";

// Get date in YYYY-MM-DD format
function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Display today's readable date
function getTodayDate() {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function getCurrentStreak(completedDates) {
  let streak = 0;

  const today = new Date();

  // If today is not completed, start checking from yesterday
  if (!completedDates.includes(getLocalDateKey(today))) {
    today.setDate(today.getDate() - 1);
  }

  // Keep checking previous days
  while (completedDates.includes(getLocalDateKey(today))) {
    streak++;

    today.setDate(today.getDate() - 1);
  }

  return streak;
}

function App() {
  const today = getLocalDateKey();

  // Load and migrate saved habits
  const [habits, setHabits] = useState(() => {
    const savedHabits = localStorage.getItem("habits");

    if (!savedHabits) {
      return [
        { id: 1, name: "Morning Exercise", completedDates: [] },
        { id: 2, name: "Reading", completedDates: [] },
        { id: 3, name: "Drink 2L Water", completedDates: [] }
      ];
    }

    const parsedHabits = JSON.parse(savedHabits);

    return parsedHabits.map((habit) => ({
      id: habit.id,
      name: habit.name,
      completedDates: Array.isArray(habit.completedDates)
        ? habit.completedDates
        : habit.completed
          ? [today]
          : []
    }));
  });

  // Save habits whenever they change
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
      completedDates: []
    };

    setHabits([...habits, habit]);
    setNewHabit("");
  }

  // Complete or Uncomplete Habit for Today
  function toggleHabit(id) {
    setHabits(
      habits.map((habit) => {
        if (habit.id === id) {
          const alreadyCompleted = habit.completedDates.includes(today);

          const updatedDates = alreadyCompleted
            ? habit.completedDates.filter((date) => date !== today)
            : [...habit.completedDates, today];

          return {
            ...habit,
            completedDates: updatedDates
          };
        }

        return habit;
      })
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

  // Check whether a habit is completed today
  const completedCount = habits.filter(
    (habit) => habit.completedDates.includes(today)
  ).length;

  // Calculate daily progress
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

      {habits.map((habit) => {
        const isCompletedToday = habit.completedDates.includes(today);

        return (
          <div key={habit.id}>
            <input
              type="checkbox"
              checked={isCompletedToday}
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
                    textDecoration: isCompletedToday
                      ? "line-through"
                      : "none"
                  }}
                >
                  {habit.name}
                </span>
                <span>
  🔥 {getCurrentStreak(habit.completedDates)} day streak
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
        );
      })}

      <h2>Daily Progress: {percentage}%</h2>

      <p>
        Completed {completedCount} out of {habits.length} habits
      </p>
    </div>
  );
}

export default App;

