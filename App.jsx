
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

  if (!completedDates.includes(getLocalDateKey(date))) {
    date.setDate(date.getDate() - 1);
  }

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

  const dates = [...new Set(completedDates)].sort();

  let longest = 1;
  let current = 1;

  for (let i = 1; i < dates.length; i++) {
    const [prevYear, prevMonth, prevDay] =
      dates[i - 1].split("-").map(Number);

    const [year, month, day] =
      dates[i].split("-").map(Number);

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

// Available habit categories
const categories = [
  "Health",
  "Learning",
  "Fitness",
  "Personal",
  "Work",
  "Other"
];

function App() {
  const today = getLocalDateKey();

  // Load saved habits from Local Storage
  const [habits, setHabits] = useState(() => {
    const savedHabits = localStorage.getItem("habits");

    if (!savedHabits) {
      return [
        {
          id: 1,
          name: "Morning Exercise",
          category: "Fitness",
          completedDates: []
        },
        {
          id: 2,
          name: "Reading",
          category: "Learning",
          completedDates: []
        },
        {
          id: 3,
          name: "Drink 2L Water",
          category: "Health",
          completedDates: []
        }
      ];
    }

    try {
      const parsedHabits = JSON.parse(savedHabits);

      return parsedHabits.map((habit) => ({
        id: habit.id,
        name: habit.name,
        category: habit.category || "Other",
        completedDates: Array.isArray(habit.completedDates)
          ? habit.completedDates
          : habit.completed
            ? [today]
            : []
      }));
    } catch (error) {
      console.error("Unable to load saved habits:", error);
      return [];
    }
  });

  // Save habits whenever they change
  useEffect(() => {
    localStorage.setItem("habits", JSON.stringify(habits));
  }, [habits]);

  const [newHabit, setNewHabit] = useState("");
  const [newCategory, setNewCategory] = useState("Health");

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  // Stage 16: Search and filter states
  const [searchText, setSearchText] = useState("");
  const [filter, setFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Add Habit
  function addHabit() {
    if (newHabit.trim() === "") return;

    const habit = {
      id: Date.now(),
      name: newHabit.trim(),
      category: newCategory,
      completedDates: []
    };

    setHabits([...habits, habit]);
    setNewHabit("");
    setNewCategory("Health");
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

  // Dashboard Statistics
  const totalHabits = habits.length;

  const completedToday = habits.filter((habit) =>
    habit.completedDates.includes(today)
  ).length;

  const pendingHabits = totalHabits - completedToday;

  const dailyProgress =
    totalHabits === 0
      ? 0
      : Math.round((completedToday / totalHabits) * 100);

  const bestStreak =
    habits.length === 0
      ? 0
      : Math.max(
          ...habits.map((habit) =>
            getLongestStreak(habit.completedDates)
          )
        );

  // Stage 16: Filter habits by search, status and category
  const filteredHabits = habits.filter((habit) => {
    const matchesSearch = habit.name
      .toLowerCase()
      .includes(searchText.toLowerCase());

    const isCompleted = habit.completedDates.includes(today);

    const matchesFilter =
      filter === "All" ||
      (filter === "Completed" && isCompleted) ||
      (filter === "Pending" && !isCompleted);

    const matchesCategory =
      categoryFilter === "All" ||
      habit.category === categoryFilter;

    return (
      matchesSearch &&
      matchesFilter &&
      matchesCategory
    );
  });

  return (
    <div className="app">

      <h1>My Habit Tracker</h1>

      <h2>{getTodayDate()}</h2>

      {/* Add Habit */}
      <div className="habit-input">

        <input
          type="text"
          placeholder="Enter your habit"
          value={newHabit}
          onChange={(e) => setNewHabit(e.target.value)}
        />

        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <button onClick={addHabit}>
          Add Habit
        </button>

      </div>

      {/* Dashboard Cards */}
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

        <div className="stat-card">
          <h3>Best Streak</h3>
          <p>{bestStreak} days</p>
        </div>

      </div>

      {/* Habit List */}
      <h2>My Habits</h2>

      {/* Stage 16: Search and Filter Controls */}
      <div className="habit-tools">

        <input
          type="search"
          placeholder="Search habits..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Habits</option>
          <option value="Completed">Completed</option>
          <option value="Pending">Pending</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

      </div>

      {/* Display Filtered Habits */}
      {filteredHabits.length === 0 ? (
        <p>No matching habits found.</p>
      ) : (
        filteredHabits.map((habit) => {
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
                    Category: {habit.category}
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
