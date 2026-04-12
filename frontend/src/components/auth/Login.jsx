import Button from "../common/Button";
import Input from "../common/Input";

function Login({
  email,
  password,
  onChange,
  onSubmit,
  loading = false,
  error = "",
  notice = "",
}) {
  return (
    <form className="auth-card" onSubmit={onSubmit}>
      <div className="auth-card__head">
        <p>Welcome back</p>
        <h2>Log in to continue your interview practice</h2>
      </div>

      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="student@realinterview.dev"
        value={email}
        onChange={onChange}
        autoComplete="email"
        required
      />
      <Input
        label="Password"
        name="password"
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={onChange}
        autoComplete="current-password"
        required
      />

      {notice ? (
        <p className="auth-card__notice" role="status">
          {notice}
        </p>
      ) : null}

      {error ? (
        <p className="auth-card__error" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" disabled={loading}>
        {loading ? "Logging in..." : "Login"}
      </Button>
    </form>
  );
}

export default Login;
