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
