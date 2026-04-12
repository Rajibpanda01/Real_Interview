import { useEffect, useState } from "react";

import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import Login from "../components/auth/Login";
import { useAuth } from "../hooks/useAuth";

const DEFAULT_REDIRECT_HASH = "#live-interview";

function LoginPage() {
  const { login, loading, user, token } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    if (user && !loading) {
      window.location.hash = DEFAULT_REDIRECT_HASH;
    }
  }, [loading, user]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    if (error) {
      setError("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });
      window.location.hash = DEFAULT_REDIRECT_HASH;
    } catch (submissionError) {
      setError(submissionError.message || "Unable to log in.");
    }
  }

  return (
    <main className="landing-shell auth-page">
      <div className="landing-shell__grid" aria-hidden="true" />

      <div className="landing-shell__content auth-page__content">
        <section className="auth-layout">
          <div className="auth-panel">
            <p className="auth-panel__eyebrow">Secure account access</p>
            <h1 className="auth-panel__title">Login with email and password</h1>
            <p className="auth-panel__description">
              Continue to your interview dashboard and open the practice rounds
              from one account.
            </p>

            <div className="auth-demo">
              <span className="auth-demo__label">Demo login</span>
              <strong>student@realinterview.dev</strong>
              <p>Password123</p>
            </div>

            <div className="auth-panel__actions">
              <Button href="#top" variant="secondary">
                Back home
              </Button>
            </div>
          </div>

          {token && !user ? (
            <div className="auth-card auth-card--compact">
              <Loader label="Checking your saved session" />
            </div>
          ) : (
            <Login
              email={form.email}
              password={form.password}
              onChange={handleChange}
              onSubmit={handleSubmit}
              loading={loading}
              error={error}
            />
          )}
        </section>
      </div>
    </main>
  );
}

export default LoginPage;
