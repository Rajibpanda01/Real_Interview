import { useState } from "react";

import Login from "../components/auth/Login";

function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <main className="auth-page">
      <Login
        email={form.email}
        password={form.password}
        onChange={handleChange}
        onSubmit={handleSubmit}
      />
    </main>
  );
}

export default LoginPage;
