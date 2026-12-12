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

// Get local date in YYYY-MM-DD format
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
  const checkDate = new Date();

  if (!completed.has(getLocalDateKey(checkDate))) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  let streak = 0;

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

// Load saved habits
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

// Load reminder settings
function loadReminderSettings() {
  try {
    const savedSettings = JSON.parse(
      localStorage.getItem("habitReminderSettings")
    );

    return {
      enabled: savedSettings?.enabled === true,
      time:
        typeof savedSettings?.time === "string"
          ? savedSettings.time
          : "20:00",
    };
  } catch {
    return {
      enabled: false,
      time: "20:00",
    };
  }
}


setHabits((previousHabits) => [...previousHabits, habit]);

    setNewHabit("");
    setNewCategory("Health");
  }

  // Toggle completion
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

  // Delete habit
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

  // Start editing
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

  // Export habit data
  function exportData() {
    const backupData = {
      exportedAt: new Date().toISOString(),
      habits,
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

  // Import habit data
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
        alert("Invalid backup file. Please select a valid habit backup.");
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

  // Enable browser notifications
  async function enableReminders() {
    if (!("Notification" in window)) {
      setNotificationStatus("not-supported");
      alert("Your browser does not support notifications.");
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      setNotificationStatus(permission);

      if (permission === "granted") {
        setReminderSettings((previous) => ({
          ...previous,
          enabled: true,
        }));

        alert("Notifications enabled successfully!");
      } else {
        setReminderSettings((previous) => ({
          ...previous,
          enabled: false,
        }));

        alert(
          "Notification permission was not granted. Check your browser settings."
        );
      }
    } catch (error) {
      console.error("Notification permission error:", error);
      alert("Unable to enable notifications.");
    }
  }

  // Disable reminders
  function disableReminders() {
    setReminderSettings((previous) => ({
      ...previous,
      enabled: false,
    }));
  }

  // Update reminder time
  function updateReminderTime(value) {
    setReminderSettings((previous) => ({
      ...previous,
      time: value,
    }));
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

  // Search and filters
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

  // Weekly activity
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

  // Monthly calendar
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

  function getCompletedCount(day) {
    if (!day) return 0;

    const dateKey = getLocalDateKey(
      new Date(calendarYear, calendarMonth, day)
    );

    return habits.filter((habit) =>
      habit.completedDates.includes(dateKey)
    ).length;
  }

  const formattedMonth = calendarDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="app-container">

      {/* HEADER */}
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

      {/* STAGE 21: REMINDER SETTINGS */}
      <section className="reminder-section">
        <h2>Daily Habit Reminder</h2>

        <p className="reminder-description">
          Choose a time to receive a notification about your daily habits.
        </p>

        <div className="reminder-controls">
          <label htmlFor="reminder-time">
            Reminder Time
          </label>

          <input
            id="reminder-time"
            type="time"
            value={reminderSettings.time}
            onChange={(event) =>
              updateReminderTime(event.target.value)
            }
          />

          {reminderSettings.enabled ? (
            <button
              className="reminder-disable"
              onClick={disableReminders}
            >
              Disable Reminders
            </button>
          ) : (
            <button onClick={enableReminders}>
              Enable Reminders
            </button>
          )}
        </div>

        <p className="reminder-status">
          Status:{" "}
          {reminderSettings.enabled &&
          notificationStatus === "granted"
            ? "Reminders are enabled"
            : notificationStatus === "denied"
              ? "Notifications blocked in browser settings"
              : notificationStatus === "not-supported"
                ? "Notifications are not supported"
                : "Reminders are disabled"}
        </p>

        <p className="reminder-note">
          Keep this app open for reminders to work. Browser notifications
          depend on your browser permissions and system settings.
        </p>
      </section>

      {/* ADD HABIT */}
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

      {/* DASHBOARD */}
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

      {/* DAILY PROGRESS */}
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

      {/* HABIT LIST */}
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

                      <button onClick={cancelEdit}>
                        Cancel
                      </button>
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

                        <button onClick={() => deleteHabit(habit.id)}>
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

      {/* WEEKLY ACTIVITY */}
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

      {/* MONTHLY CALENDAR */}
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

