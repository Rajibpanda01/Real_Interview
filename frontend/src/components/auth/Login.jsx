import Button from "../common/Button";
import Input from "../common/Input";

function Login({
  email,
  password,
  onChange,
  onSubmit,
  loading = false,
  error = "",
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
      />
      <Input
        label="Password"
        name="password"
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={onChange}
        error={error}
      />

      <Button href="#" className={loading ? "is-disabled" : ""}>
        {loading ? "Logging in..." : "Login"}
      </Button>
    </form>
  );
}

export default Login;
