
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

// Calculate current streak
function getCurrentStreak(completedDates) {
  let streak = 0;
  const date = new Date();

  // If today is not completed, start checking from yesterday
  if (!completedDates.includes(getLocalDateKey(date))) {
    date.setDate(date.getDate() - 1);
  }

  // Count consecutive completed days
  while (completedDates.includes(getLocalDateKey(date))) {
    streak++;
    date.setDate(date.getDate() - 1);
  }

  return streak;
}

// Calculate longest streak
function getLongestStreak(completedDates) {
  if (completedDates.length === 0) {
    return 0;
  }

  // Remove duplicates and sort dates
  const dates = [...new Set(completedDates)].sort();

  let longest = 1;
  let current = 1;

  for (let i = 1; i < dates.length; i++) {
    const [prevYear, prevMonth, prevDay] =
      dates[i - 1].split("-").map(Number);

    const [year, month, day] =
      dates[i].split("-").map(Number);

    // Compare calendar dates using UTC to avoid timezone issues
    const previousDate = Date.UTC(
      prevYear,
      prevMonth - 1,
      prevDay
    );

    const currentDate = Date.UTC(
      year,
      month - 1,
      day
    );

    const difference =
      (currentDate - previousDate) / (1000 * 60 * 60 * 24);

    if (difference === 1) {
      current++;
    } else {
      current = 1;
    }

    longest = Math.max(longest, current);
  }

  return longest;
}

function App() {
  const today = getLocalDateKey();

  // Load saved habits from Local Storage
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

    // Migrate old habit data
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

  // Complete or uncomplete today's habit
  function toggleHabit(id) {
    setHabits(
      habits.map((habit) => {
        if (habit.id === id) {
          const alreadyCompleted =
            habit.completedDates.includes(today);

          const updatedDates = alreadyCompleted
            ? habit.completedDates.filter(
                (date) => date !== today
              )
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

  // Cancel Editing
  function cancelEdit() {
    setEditingId(null);
    setEditText("");
  }

  // STEP 8: Dashboard Statistics

  // Total number of habits
  const totalHabits = habits.length;

  // Number of habits completed today
  const completedToday = habits.filter((habit) =>
    habit.completedDates.includes(today)
  ).length;

  // Number of habits pending today
  const pendingHabits = totalHabits - completedToday;

  // Calculate daily progress percentage
  const dailyProgress =
    totalHabits === 0
      ? 0
      : Math.round((completedToday / totalHabits) * 100);

  // Calculate highest streak across all habits
  const bestStreak =
    habits.length === 0
      ? 0
      : Math.max(
          ...habits.map((habit) =>
            getLongestStreak(habit.completedDates)
          )
        );

  return (
    <div className="app">

      <h1>My Habit Tracker</h1>

      {/* Today's Date */}
      <h2>{getTodayDate()}</h2>

      {/* Add Habit */}
      <div className="habit-input">
        <input
          type="text"
          placeholder="Enter your habit"
          value={newHabit}
          onChange={(e) => setNewHabit(e.target.value)}
        />

        <button onClick={addHabit}>
          Add Habit
        </button>
      </div>

      {/* STEP 8: Dashboard Cards */}
      <div className="stats-container">

        <div className="stat-card">
          <h3>Total Habits</h3>
          <p>{totalHabits}</p>
        </div>

        <div className="stat-card">
          <h3>Completed Today</h3>
          <p>{completedToday}</p>
        </div>

        <div className="stat-card">
          <h3>Pending Habits</h3>
          <p>{pendingHabits}</p>
        </div>

        <div className="stat-card">
          <h3>Daily Progress</h3>
          <p>{dailyProgress}%</p>
        </div>

      </div>

      {/* Habit List */}
      <h2>My Habits</h2>

      {habits.length === 0 ? (
        <p>No habits added yet. Start by adding a habit!</p>
      ) : (
        habits.map((habit) => {
          const isCompletedToday =
            habit.completedDates.includes(today);

          return (
            <div className="habit-item" key={habit.id}>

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
                    onChange={(e) =>
                      setEditText(e.target.value)
                    }
                  />

                  <button onClick={() => saveEdit(habit.id)}>
                    Save
                  </button>

                  <button onClick={cancelEdit}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <span
                    className={
                      isCompletedToday ? "completed" : ""
                    }
                  >
                    {habit.name}
                  </span>

                  <span className="streak-info">
                    🔥 Current:{" "}
                    {getCurrentStreak(habit.completedDates)} days
                  </span>

                  <span className="streak-info">
                    🏆 Longest:{" "}
                    {getLongestStreak(habit.completedDates)} days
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
        })
      )}

      {/* Daily Progress Details */}
      <h2>Daily Progress: {dailyProgress}%</h2>

      <p>
        Completed {completedToday} out of {totalHabits} habits
      </p>

    </div>
  );
}

export default App;
