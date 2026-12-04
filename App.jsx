
import { useState } from "react";

function App() {

  const [habits, setHabits] = useState([]);

  const [newHabit, setNewHabit] = useState("");

  function addHabit() {

    if (newHabit.trim() === "") {
      return;
    }

    setHabits([...habits, newHabit]);

    setNewHabit("");
  }

  return (
    <div>
      <h1>My Habit Tracker</h1>

      <input
        type="text"
        placeholder="Enter your habit"
        value={newHabit}
        onChange={(e) => setNewHabit(e.target.value)}
      />

      <button onClick={addHabit}>
        Add Habit
      </button>

      <h2>My Habits</h2>

      {habits.map((habit, index) => (
        <p key={index}>
          {index + 1}. {habit}
        </p>
      ))}

    </div>
  );
}

export default App;
