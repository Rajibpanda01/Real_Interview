import { useEffect, useState } from "react";

import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import Login from "../components/auth/Login";
import Register from "../components/auth/Register";
import { useAuth } from "../hooks/useAuth";

const DEFAULT_REDIRECT_HASH = "#live-interview";
const SIGNUP_HASH = "#signup";
const LOGIN_HASH = "#login";

function LoginPage({ mode = "signup" }) {
  const { login, register, loading, user, token } = useAuth();
  const [activeMode, setActiveMode] = useState(mode);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    full_name: "",
    email: "",
    target_role: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (user && !loading) {
      window.location.hash = DEFAULT_REDIRECT_HASH;
    }
  }, [loading, user]);

  useEffect(() => {
    setActiveMode(mode);
  }, [mode]);

  function resetMessages() {
    if (error) {
      setError("");
    }
    if (notice) {
      setNotice("");
    }
  }

  function handleLoginChange(event) {
    const { name, value } = event.target;
    setLoginForm((previous) => ({ ...previous, [name]: value }));
    resetMessages();
  }

  function handleRegisterChange(event) {
    const { name, value } = event.target;
    setRegisterForm((previous) => ({ ...previous, [name]: value }));
    resetMessages();
  }

  function switchMode(nextMode) {
    resetMessages();
    setActiveMode(nextMode);
    window.location.hash = nextMode === "signup" ? SIGNUP_HASH : LOGIN_HASH;
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      await login({
        email: loginForm.email.trim(),
        password: loginForm.password,
      });
      window.location.hash = DEFAULT_REDIRECT_HASH;
    } catch (submissionError) {
      setError(submissionError.message || "Unable to log in.");
    }
  }

  async function handleRegisterSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      const nextEmail = registerForm.email.trim();
      await register(
        {
          ...registerForm,
          email: nextEmail,
        },
        { autoLogin: false },
      );

      setLoginForm({
        email: nextEmail,
        password: registerForm.password,
      });
      setActiveMode("login");
      setNotice("Account created. Log in with your new email and password.");
      window.location.hash = LOGIN_HASH;
    } catch (submissionError) {
      setError(submissionError.message || "Unable to create account.");
    }
  }

  const isSignup = activeMode === "signup";

  return (
    <main className="landing-shell auth-page">
      <div className="landing-shell__grid" aria-hidden="true" />

      <div className="landing-shell__content auth-page__content">
        <section className="auth-layout">
          <div className="auth-panel">
            <p className="auth-panel__eyebrow">
              {isSignup ? "Create your account first" : "Login to continue"}
            </p>
            <h1 className="auth-panel__title">
              {isSignup ? "Sign up, then log in to start" : "Log in with email and password"}
            </h1>
            <p className="auth-panel__description">
              {isSignup
                ? "Create your profile, then log in and continue into the interview dashboard."
                : "Use your registered email and password to continue into the interview dashboard."}
            </p>

            <div className="auth-steps" aria-label="Auth steps">
              <div className={`auth-step${isSignup ? " auth-step--active" : ""}`}>
                <span>1</span>
                <div>
                  <strong>Sign up</strong>
                  <p>Create your account with name, email, role, and password.</p>
                </div>
              </div>
              <div className={`auth-step${!isSignup ? " auth-step--active" : ""}`}>
                <span>2</span>
                <div>
                  <strong>Log in</strong>
                  <p>Use the same email and password to open your interview flow.</p>
                </div>
              </div>
            </div>

            <div className="auth-demo">
              <span className="auth-demo__label">Demo account</span>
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
            <div className="auth-form-stack">
              <div className="auth-switcher" aria-label="Choose authentication step">
                <button
                  type="button"
                  className={`auth-switcher__button${isSignup ? " auth-switcher__button--active" : ""}`}
                  onClick={() => switchMode("signup")}
                >
                  Sign up
                </button>
                <button
                  type="button"
                  className={`auth-switcher__button${!isSignup ? " auth-switcher__button--active" : ""}`}
                  onClick={() => switchMode("login")}
                >
                  Login
                </button>
              </div>

              {isSignup ? (
                <>
                  <Register
                    form={registerForm}
                    onChange={handleRegisterChange}
                    onSubmit={handleRegisterSubmit}
                    loading={loading}
                    error={error}
                    notice={notice}
                  />
                  <p className="auth-footer">
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="auth-link-button"
                      onClick={() => switchMode("login")}
                    >
                      Log in
                    </button>
                  </p>
                </>
              ) : (
                <>
                  <Login
                    email={loginForm.email}
                    password={loginForm.password}
                    onChange={handleLoginChange}
                    onSubmit={handleLoginSubmit}
                    loading={loading}
                    error={error}
                    notice={notice}
                  />
                  <p className="auth-footer">
                    Need a new account?{" "}
                    <button
                      type="button"
                      className="auth-link-button"
                      onClick={() => switchMode("signup")}
                    >
                      Sign up first
                    </button>
                  </p>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default LoginPage;
