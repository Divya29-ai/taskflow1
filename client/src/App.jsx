import { useState } from "react";
import Auth from "./Auth.jsx";
import Dashboard from "./Dashboard.jsx";

export default function App() {
  const [name, setName] = useState(localStorage.getItem("token") && localStorage.getItem("name"));

  function login(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("name", data.name);
    setName(data.name);
  }

  function logout() {
    localStorage.clear();
    setName(null);
  }

  return name ? <Dashboard name={name} onLogout={logout} /> : <Auth onLogin={login} />;
}
