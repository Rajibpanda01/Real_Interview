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
        <p>Existing user login</p>
        <h2>Use your email and password to continue</h2>
      </div>

      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="student@realinterview.dev"
        value={email}
        onChange={onChange}
        autoComplete="email"
        helperText="Enter the email you used during signup."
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
        helperText="Old users only need email and password here."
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
