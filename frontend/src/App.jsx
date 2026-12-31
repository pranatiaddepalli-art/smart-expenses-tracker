import { useState, useEffect } from "react";
import "./App.css";

const API = "http://localhost:5000/expenses";
const empty = { title: "", amount: "", category: "Food" };

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error();
      setExpenses(await res.json());
      setError("");
    } catch {
      setError("Cannot reach the server. Is the backend running?");
    }
  };

  useEffect(() => { load(); }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setForm(empty);
      load();
    } catch {
      setError("Could not add the expense.");
    }
  };

  const remove = async (id) => {
    try {
      await fetch(`${API}/${id}`, { method: "DELETE" });
      load();
    } catch {
      setError("Could not delete the expense.");
    }
  };

  const total = expenses.reduce((sum, x) => sum + x.amount, 0);

  return (
    <div className="box">
      <h1>Smart Expense Tracker</h1>
      <h2>Total: ₹{total}</h2>
      {error && <p className="error">{error}</p>}

      <form onSubmit={add}>
        <input name="title" placeholder="Title" value={form.title} onChange={change} required />
        <input name="amount" type="number" min="1" step="0.01" placeholder="Amount" value={form.amount} onChange={change} required />
        <select name="category" value={form.category} onChange={change}>
          {["Food", "Travel", "Shopping", "Bills", "Other"].map((c) => <option key={c}>{c}</option>)}
        </select>
        <button>Add</button>
      </form>

      <ul>
        {expenses.map((x) => (
          <li key={x._id}>
            <span>{x.title} ({x.category})</span>
            <span>₹{x.amount} <button onClick={() => remove(x._id)}>Delete</button></span>
          </li>
        ))}
      </ul>
    </div>
  );
}