import { useState, useEffect, useRef } from "react";

// ---------- DATE HELPERS ----------

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function getTodayDate() {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function formatMonth(date) {
  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric"
  });
}

// ---------- STREAK HELPERS ----------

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

function getLongestStreak(completedDates) {
  if (completedDates.length === 0) return 0;

  const dates = [...new Set(completedDates)].sort();

  let longest = 1;
  let current = 1;

  for (let i = 1; i < dates.length; i++) {
    const previous = parseDateKey(dates[i - 1]);
    const currentDate = parseDateKey(dates[i]);

    const difference =
      (Date.UTC(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate()
      ) -
        Date.UTC(
          previous.getFullYear(),
          previous.getMonth(),
          previous.getDate()
        )) /
      (1000 * 60 * 60 * 24);

    if (difference === 1) {
      current++;
    } else {
      current = 1;
    }

    longest = Math.max(longest, current);
  }

  return longest;
}

// ---------- CATEGORIES ----------

const categories = [
  "Health",
  "Learning",
  "Fitness",
  "Personal",
  "Work",
  "Other"
];

const defaultHabits = [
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

// ---------- MAIN APP ----------

function App() {
  const today = getLocalDateKey();

  // Load saved habits
  const [habits, setHabits] = useState(() => {
    const savedHabits = localStorage.getItem("habits");

    if (!savedHabits) return defaultHabits;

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
      console.error("Unable to load habits:", error);
      return defaultHabits;
    }
  });

  // Save habits
  useEffect(() => {
    localStorage.setItem("habits", JSON.stringify(habits));
  }, [habits]);

  // Form states
  const [newHabit, setNewHabit] = useState("");
  const [newCategory, setNewCategory] = useState("Health");

  // Editing states
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editCategory, setEditCategory] = useState("Health");

  // Search and filter states
  const [searchText, setSearchText] = useState("");
  const [filter, setFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Stage 19: Calendar month state
  const [calendarDate, setCalendarDate] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  // ---------- ADD HABIT ----------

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

  // ---------- COMPLETE HABIT ----------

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

  // ---------- DELETE HABIT ----------

  function deleteHabit(id) {
    setHabits(habits.filter((habit) => habit.id !== id));
  }

  // ---------- STAGE 17: EDIT HABIT ----------

  function startEdit(habit) {
    setEditingId(habit.id);
    setEditText(habit.name);
    setEditCategory(habit.category);
  }

  function saveEdit(id) {
    if (editText.trim() === "") return;

    setHabits(
      habits.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              name: editText.trim(),
              category: editCategory
            }
          : habit
      )
    );

    cancelEdit();
  }

  function cancelEdit() {
    setEditingId(null);
    setEditText("");
    setEditCategory("Health");
  }

  // ---------- DASHBOARD STATISTICS ----------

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

  // ---------- STAGE 16: SEARCH AND FILTER ----------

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

  // ---------- STAGE 18: WEEKLY ACTIVITY ----------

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
        weekday: "short"
      }),
      count: completedCount
    };
  });

  const maxWeeklyCount = Math.max(
    1,
    ...weeklyActivity.map((day) => day.count)
  );

  // ---------- STAGE 19: MONTHLY CALENDAR ----------

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const firstDay = new Date(year, month, 1).getDay();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ];

  function changeMonth(direction) {
    setCalendarDate(
      new Date(year, month + direction, 1)
    );
  }

  function getCompletedCount(day) {
    const dateKey = getLocalDateKey(
      new Date(year, month, day)
    );

    return habits.filter((habit) =>
      habit.completedDates.includes(dateKey)
    ).length;
  }

  return (
    <div className="app">

      {/* HEADER */}
      <header className="app-header">
        <h1>My Habit Tracker</h1>
        <p>{getTodayDate()}</p>
      </header>

      {/* ADD HABIT */}
      <section className="habit-input">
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

        <button onClick={addHabit}>Add Habit</button>
      </section>

      {/* DASHBOARD */}
      <section className="stats-container">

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

      </section>

      {/* DAILY PROGRESS */}
      <section className="progress-section">
        <h2>Daily Progress</h2>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${dailyProgress}%` }}
          />
        </div>

        <p>
          Completed {completedToday} out of {totalHabits} habits
        </p>
      </section>

      {/* STAGE 18: WEEKLY ACTIVITY */}
      <section className="weekly-section">
        <h2>Weekly Activity</h2>
        <p>Habits completed during the last 7 days</p>

        <div className="weekly-chart">
          {weeklyActivity.map((day) => (
            <div className="weekly-bar-item" key={day.date}>
              <span className="weekly-count">{day.count}</span>

              <div className="weekly-bar-track">
                <div
                  className="weekly-bar"
                  style={{
                    height: `${(day.count / maxWeeklyCount) * 100}%`
                  }}
                />
              </div>

              <span className="weekly-day">{day.day}</span>
            </div>
          ))}
        </div>
      </section>

      {/* STAGE 19: MONTHLY CALENDAR */}
      <section className="calendar-section">
        <div className="calendar-header">
          <button onClick={() => changeMonth(-1)}>
            Previous
          </button>

          <h2>{formatMonth(calendarDate)}</h2>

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
                  className="calendar-empty"
                  key={`empty-${index}`}
                />
              );
            }

            const completedCount = getCompletedCount(day);

            const isToday =
              getLocalDateKey(new Date(year, month, day)) === today;

            return (
              <div
                className={`calendar-day ${
                  completedCount > 0 ? "has-completion" : ""
                } ${isToday ? "is-today" : ""}`}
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

        <p className="calendar-note">
          Numbers show how many habits were completed on each day.
        </p>
      </section>

      {/* HABIT LIST */}
      <section className="habits-section">
        <h2>My Habits</h2>

        {/* SEARCH AND FILTER */}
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

        {/* FILTERED HABITS */}
        {filteredHabits.length === 0 ? (
          <p className="empty-message">
            No matching habits found.
          </p>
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
                  <div className="edit-area">

                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                    />

                    {/* STAGE 17: EDIT CATEGORY */}
                    <select
                      value={editCategory}
                      onChange={(e) =>
                        setEditCategory(e.target.value)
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

                    <button onClick={cancelEdit}>
                      Cancel
                    </button>

                  </div>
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
                      {habit.category}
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
      </section>

      <footer className="app-footer">
        <p>Keep going. Small habits create big results.</p>
      </footer>

    </div>
  );
}

export default App;
