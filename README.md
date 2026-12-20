# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

Habit Tracker – Streak Analytics Dashboard

A modern and responsive Habit Tracker built using React and Vite. This application helps users build better daily habits, track their progress, monitor streaks and understand their consistency through a simple dashboard.

The project started as a beginner-friendly React application and is being developed step by step with practical features and a clean user interface.
Overview
The Habit Tracker allows users to create and manage daily habits, track completed activities, view their progress and maintain consistency.
It also includes category-based organisation, weekly activity tracking, a monthly calendar and browser-based daily reminders.

Features
1. Habit Management
Add new daily habits.
Edit existing habit names.
Delete habits.
Mark habits as completed or pending.
Organise habits using different categories.
2. Habit Streak Analytics
Track current streaks.
Calculate the longest streak.
Monitor daily completion progress.
View total completed and pending habits.
3. Search and Filters
Search habits by name.
Filter completed and pending habits.
Filter habits by category.
4. Progress Dashboard
View total habits.
Check daily completed habits.
Monitor pending habits.
View overall daily progress.
5. Weekly Activity
View habit completion activity for the last seven days.
Track daily completion counts through a bar chart.
6. Monthly Calendar
View monthly habit completion activity.
Navigate between previous and next months.
Identify dates with completed habits.
7. Data Storage and Backup
Save habit data using browser Local Storage.
Export habit information as a JSON backup.
Import previously exported habit data.
Restore saved habits and completion history.
8. Daily Habit Reminders
Choose a preferred daily reminder time.
Enable or disable browser notifications.
Receive reminders about pending habits.
Save reminder preferences using Local Storage.
Note: Browser reminders work while the application is open and notification permission is granted. They are not guaranteed when the browser or application is closed.