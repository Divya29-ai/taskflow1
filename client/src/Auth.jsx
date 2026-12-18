import { useState } from "react";
import { api } from "./api.js";

export default function Auth({ onLogin }) {
  const [isNew, setIsNew] = useState(false); // false = login, true = register
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    try {
      onLogin(await api(isNew ? "/register" : "/login", "POST", form));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-3 rounded-2xl border-t-8 border-teal-700 bg-white p-6 shadow">
        <h1 className="text-3xl font-bold">TaskFlow</h1>
        <p className="text-slate-600">{isNew ? "Create your student account" : "Log in to see your tasks"}</p>
        {isNew && <input name="name" className="input" placeholder="Name" required />}
        <input name="email" type="email" className="input" placeholder="Email" required />
        <input name="password" type="password" className="input" placeholder="Password (6+ characters)" minLength={6} required />
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full">{isNew ? "Register" : "Log in"}</button>
        <button type="button" className="link" onClick={() => { setIsNew(!isNew); setError(""); }}>
          {isNew ? "I already have an account" : "Create a new account"}
        </button>
      </form>
    </main>
  );
}
