# Habit-Tracker-with-Streak-Analytics
It moves beyond basic CRUD tutorials into real-world date logic,local storage, persistence and data Visualization 
# Habit Tracker – Streak Analytics Dashboard

A modern, interactive Habit Tracker built with **React.js** that helps users build consistency, track daily habits, and visualize their progress through streak analytics.

The application focuses on creating a simple yet engaging productivity experience with persistent data storage, date-based tracking, and visual progress indicators.

# Features

- **Habit Management:** Add, edit, and delete daily habits.
- **Daily Tracking:** Mark habits as completed or pending.
- **Streak Counter:** Track consecutive days of completing habits.
- **Streak Analytics:** Visualize current streaks, longest streaks, and completion rates.
- **Progress Dashboard:** View daily, weekly, and overall performance.
- **Calendar View:** Track completed habits across different dates.
- **Local Storage:** Automatically save habits and progress in the browser.
- **Responsive Design:** Works across desktop, tablet, and mobile devices.
- **Interactive UI:** Smooth transitions, animations, and an intuitive dashboard.

## Tech Stack

| Technology        | Purpose                |
| ----------------- | ---------------------- |
| React.js          | Frontend development   |
| JavaScript (ES6+) | Application logic      |
| HTML5             | Structure              |
| CSS3              | Styling and animations |
| Lucide React      | Icons                  |
| Local Storage     | Data persistence       |
| Recharts          | Data visualization     |
| Git & GitHub      | Version control        |

## 📊 Dashboard Analytics

The dashboard provides insights into your productivity:

- Total habits created
- Daily completion percentage
- Current streak
- Longest streak
- Weekly habit completion
- Overall consistency rate

##  Project Structure

```text
habit-tracker/
│
├── public/
│   └── favicon.ico
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── HabitCard.jsx
│   │   ├── HabitForm.jsx
│   │   ├── StreakCard.jsx
│   │   ├── Calendar.jsx
│   │   └── Analytics.jsx
│   │
│   ├── pages/
│   │   └── Dashboard.jsx
│   │
│   ├── utils/
│   │   ├── dateUtils.js
│   │   ├── streakUtils.js
│   │   └── storage.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── package.json
└── README.md
```

## Getting Started

Follow these steps to run the project locally.

**1. Clone the repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

**2. Navigate to the project folder**

```bash
cd habit-tracker
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open in browser**

Visit the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

# Key Concepts Practiced

This project demonstrates practical frontend development concepts:

- React functional components and Hooks
- State management using `useState` and `useEffect`
- Component-based architecture
- JavaScript date manipulation
- Consecutive-day streak calculation
- Browser Local Storage API
- Data visualization
- Responsive web design
- Reusable components and clean code structure

# Future Improvements

- [ ] Dark and light theme
- [ ] User authentication
- [ ] Cloud-based data synchronization
- [ ] Habit reminders and notifications
- [ ] Monthly productivity reports
- [ ] Export analytics as PDF
- [ ] Custom habit categories

#  Project Goal

The goal of this project is to build a practical React application that goes beyond basic CRUD functionality and demonstrates real-world frontend development skills, logical problem-solving, date handling, data persistence, and analytical thinking.



