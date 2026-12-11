
import { useState, useEffect, useRef } from "react";

// Available habit categories
const categories = [
  "Health",
  "Learning",
  "Fitness",
  "Personal",
  "Work",
  "Other",
];

// Get date in YYYY-MM-DD format using local time
function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Display today's date
function getTodayDate() {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Calculate current streak
function getCurrentStreak(completedDates = []) {
  const completed = new Set(completedDates);
  const today = new Date();

  let streak = 0;
  const checkDate = new Date(today);

  // If today is not completed, allow the streak to continue from yesterday
  if (!completed.has(getLocalDateKey(checkDate))) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  while (completed.has(getLocalDateKey(checkDate))) {
    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  return streak;
}

// Calculate longest streak
function getLongestStreak(completedDates = []) {
  if (completedDates.length === 0) return 0;

  const sortedDates = [...new Set(completedDates)].sort();

  let longestStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const previousDate = new Date(`${sortedDates[i - 1]}T00:00:00`);
    const currentDate = new Date(`${sortedDates[i]}T00:00:00`);

    const difference =
      (currentDate - previousDate) / (1000 * 60 * 60 * 24);

    if (difference === 1) {
      currentStreak++;
    } else {
      currentStreak = 1;
    }

    longestStreak = Math.max(longestStreak, currentStreak);
  }

  return longestStreak;
}

// Get habits from Local Storage and support older saved data
function loadSavedHabits() {
  try {
    const savedHabits = localStorage.getItem("habits");

    if (!savedHabits) return [];

    const parsedHabits = JSON.parse(savedHabits);

    if (!Array.isArray(parsedHabits)) return [];

    return parsedHabits.map((habit) => ({
      id: habit.id ?? Date.now() + Math.random(),
      name: habit.name || "Untitled Habit",
      category: categories.includes(habit.category)
        ? habit.category
        : "Other",
      completedDates: Array.isArray(habit.completedDates)
        ? habit.completedDates
        : habit.completed
          ? [getLocalDateKey()]
          : [],
    }));
  } catch (error) {
    console.error("Unable to load habits:", error);
    return [];
  }
}

function App() {
  // Main habit data
  const [habits, setHabits] = useState(loadSavedHabits);

  // Add habit states
  const [newHabit, setNewHabit] = useState("");
  const [newCategory, setNewCategory] = useState("Health");

  // Edit habit states
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editCategory, setEditCategory] = useState("Health");

  // Search and filter states
  const [searchText, setSearchText] = useState("");
  const [filter, setFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Calendar state
  const [calendarDate, setCalendarDate] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  // File input reference for importing backup
  const importInputRef = useRef(null);

  const today = getLocalDateKey();

  // Save habits whenever the data changes
  useEffect(() => {
    localStorage.setItem("habits", JSON.stringify(habits));
  }, [habits]);

  // Add a new habit
  function addHabit(event) {
    event.preventDefault();

    const habitName = newHabit.trim();

    if (!habitName) return;

    const habit = {
      id: Date.now(),
      name: habitName,
      category: newCategory,
      completedDates: [],
    };

    setHabits((previousHabits) => [...previousHabits, habit]);

    setNewHabit("");
    setNewCategory("Health");
  }

  // Complete or uncomplete a habit
  function toggleHabit(id) {
    setHabits((previousHabits) =>
      previousHabits.map((habit) => {
        if (habit.id !== id) return habit;

        const alreadyCompleted = habit.completedDates.includes(today);

        return {
          ...habit,
          completedDates: alreadyCompleted
            ? habit.completedDates.filter((date) => date !== today)
            : [...habit.completedDates, today],
        };
      })
    );
  }

  // Delete a habit
  function deleteHabit(id) {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this habit?"
    );

    if (!shouldDelete) return;

    setHabits((previousHabits) =>
      previousHabits.filter((habit) => habit.id !== id)
    );

    if (editingId === id) {
      cancelEdit();
    }
  }

  // Start editing a habit
  function startEdit(habit) {
    setEditingId(habit.id);
    setEditText(habit.name);
    setEditCategory(habit.category || "Other");
  }

  // Save edited habit
  function saveEdit(id) {
    const updatedName = editText.trim();

    if (!updatedName) return;

    setHabits((previousHabits) =>
      previousHabits.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              name: updatedName,
              category: editCategory,
            }
          : habit
      )
    );

    cancelEdit();
  }

  // Cancel editing
  function cancelEdit() {
    setEditingId(null);
    setEditText("");
    setEditCategory("Health");
  }

  // Export habit data as JSON
  function exportData() {
    const backupData = {
      exportedAt: new Date().toISOString(),
      habits: habits,
    };

    const jsonData = JSON.stringify(backupData, null, 2);

    const blob = new Blob([jsonData], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "habit-tracker-backup.json";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Import habit data from JSON
  function importData(event) {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const backupData = JSON.parse(e.target.result);

        if (!Array.isArray(backupData.habits)) {
          throw new Error("Invalid backup file");
        }

        const importedHabits = backupData.habits.map((habit) => {
          if (
            !habit ||
            typeof habit.id !== "number" ||
            typeof habit.name !== "string" ||
            !habit.name.trim() ||
            !Array.isArray(habit.completedDates) ||
            !habit.completedDates.every(
              (date) =>
                typeof date === "string" &&
                /^\d{4}-\d{2}-\d{2}$/.test(date)
            )
          ) {
            throw new Error("Invalid habit data");
          }

          return {
            id: habit.id,
            name: habit.name.trim(),
            category: categories.includes(habit.category)
              ? habit.category
              : "Other",
            completedDates: [...new Set(habit.completedDates)],
          };
        });

        const shouldImport = window.confirm(
          "Importing will replace your current habits. Continue?"
        );

        if (shouldImport) {
          setHabits(importedHabits);
          cancelEdit();
          alert("Your habits have been imported successfully!");
        }
      } catch (error) {
        alert(
          "Invalid backup file. Please select a valid habit backup."
        );
        console.error(error);
      } finally {
        event.target.value = "";
      }
    };

    reader.onerror = () => {
      alert("Unable to read this file.");
      event.target.value = "";
    };

    reader.readAsText(file);
  }

  // Dashboard calculations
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

  // Search and filter habits
  const filteredHabits = habits.filter((habit) => {
    const matchesSearch = habit.name
      .toLowerCase()
      .includes(searchText.toLowerCase());

    const isCompleted = habit.completedDates.includes(today);

    const matchesStatus =
      filter === "All" ||
      (filter === "Completed" && isCompleted) ||
      (filter === "Pending" && !isCompleted);

    const matchesCategory =
      categoryFilter === "All" ||
      habit.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Weekly activity for the last seven days
  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const dateKey = getLocalDateKey(date);

    const completedCount = habits.filter((habit) =>
      habit.completedDates.includes(dateKey)
    ).length;

    return {
      date: dateKey,
      day: date.toLocaleDateString("en-IN", {
        weekday: "short",
      }),
      count: completedCount,
    };
  });

  const maxWeeklyCount = Math.max(
    1,
    ...weeklyActivity.map((day) => day.count)
  );

  // Monthly calendar calculations
  const calendarYear = calendarDate.getFullYear();
  const calendarMonth = calendarDate.getMonth();

  const daysInMonth = new Date(
    calendarYear,
    calendarMonth + 1,
    0
  ).getDate();

  const firstDay = new Date(
    calendarYear,
    calendarMonth,
    1
  ).getDay();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  // Change calendar month
  function changeMonth(direction) {
    setCalendarDate(
      (previousDate) =>
        new Date(
          previousDate.getFullYear(),
          previousDate.getMonth() + direction,
          1
        )
    );
  }

  // Get number of completed habits on a calendar date
  function getCompletedCount(day) {
    if (!day) return 0;

    const dateKey = getLocalDateKey(
      new Date(calendarYear, calendarMonth, day)
    );

    return habits.filter((habit) =>
      habit.completedDates.includes(dateKey)
    ).length;
  }

  // Format calendar month
  const formattedMonth = calendarDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <h1>My Habit Tracker</h1>
        <p>{getTodayDate()}</p>

        <div className="backup-buttons">
          <button onClick={exportData}>Export Backup</button>

          <button onClick={() => importInputRef.current.click()}>
            Import Backup
          </button>

          <input
            type="file"
            accept=".json,application/json"
            ref={importInputRef}
            onChange={importData}
            hidden
          />
        </div>
      </header>

      {/* Add Habit Section */}
      <section className="add-habit-section">
        <h2>Add a New Habit</h2>

        <form onSubmit={addHabit} className="add-habit-form">
          <input
            type="text"
            placeholder="Enter your habit..."
            value={newHabit}
            onChange={(event) => setNewHabit(event.target.value)}
          />

          <select
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <button type="submit">Add Habit</button>
        </form>
      </section>

      {/* Dashboard Statistics */}
      <section className="dashboard">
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
          <h3>Best Streak</h3>
          <p>{bestStreak} Days</p>
        </div>
      </section>

      {/* Daily Progress */}
      <section className="progress-section">
        <h2>Today's Progress</h2>

        <div className="progress-info">
          <span>{completedToday} completed</span>
          <span>{dailyProgress}%</span>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${dailyProgress}%` }}
          ></div>
        </div>
      </section>

      {/* Habit Search and Filters */}
      <section className="habit-section">
        <h2>My Habits</h2>

        <div className="habit-tools">
          <input
            type="text"
            placeholder="Search habits..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Habits</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(event.target.value)
            }
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Habit List */}
        <div className="habit-list">
          {filteredHabits.length === 0 ? (
            <p className="empty-message">
              No habits found. Add a new habit to get started!
            </p>
          ) : (
            filteredHabits.map((habit) => {
              const isCompleted = habit.completedDates.includes(today);

              const currentStreak = getCurrentStreak(
                habit.completedDates
              );

              const longestStreak = getLongestStreak(
                habit.completedDates
              );

              return (
                <div className="habit-card" key={habit.id}>
                  {editingId === habit.id ? (
                    <div className="edit-form">
                      <input
                        type="text"
                        value={editText}
                        onChange={(event) =>
                          setEditText(event.target.value)
                        }
                        placeholder="Habit name"
                      />

                      <select
                        value={editCategory}
                        onChange={(event) =>
                          setEditCategory(event.target.value)
                        }
                      >
                        {categories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>

                      <button onClick={() => saveEdit(habit.id)}>
                        Save
                      </button>

                      <button onClick={cancelEdit}>Cancel</button>
                    </div>
                  ) : (
                    <>
                      <div className="habit-info">
                        <label className="habit-name">
                          <input
                            type="checkbox"
                            checked={isCompleted}
                            onChange={() => toggleHabit(habit.id)}
                          />

                          <span
                            className={
                              isCompleted ? "completed-text" : ""
                            }
                          >
                            {habit.name}
                          </span>
                        </label>

                        <span className="habit-category">
                          {habit.category}
                        </span>
                      </div>

                      <div className="habit-streak">
                        <span>Current: {currentStreak} days</span>
                        <span>Longest: {longestStreak} days</span>
                      </div>

                      <div className="habit-actions">
                        <button onClick={() => startEdit(habit)}>
                          Edit
                        </button>

                        <button
                          onClick={() => deleteHabit(habit.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Weekly Activity Chart */}
      <section className="weekly-section">
        <h2>Weekly Activity</h2>

        <div className="weekly-chart">
          {weeklyActivity.map((day) => (
            <div className="weekly-bar-item" key={day.date}>
              <span className="weekly-count">{day.count}</span>

              <div className="weekly-bar-track">
                <div
                  className="weekly-bar"
                  style={{
                    height: `${
                      (day.count / maxWeeklyCount) * 100
                    }%`,
                  }}
                ></div>
              </div>

              <span className="weekly-day">{day.day}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Monthly Calendar */}
      <section className="calendar-section">
        <div className="calendar-header">
          <button onClick={() => changeMonth(-1)}>
            Previous
          </button>

          <h2>{formattedMonth}</h2>

          <button onClick={() => changeMonth(1)}>
            Next
          </button>
        </div>

        <div className="calendar-grid">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
            (day) => (
              <div className="calendar-weekday" key={day}>
                {day}
              </div>
            )
          )}

          {calendarDays.map((day, index) => {
            if (day === null) {
              return (
                <div
                  className="calendar-day empty-day"
                  key={`empty-${index}`}
                ></div>
              );
            }

            const completedCount = getCompletedCount(day);

            const isToday =
              getLocalDateKey(
                new Date(calendarYear, calendarMonth, day)
              ) === today;

            return (
              <div
                className={`calendar-day ${
                  isToday ? "today" : ""
                } ${completedCount > 0 ? "has-completion" : ""}`}
                key={day}
              >
                <span>{day}</span>

                {completedCount > 0 && (
                  <small>{completedCount} done</small>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default App;
