import Button from "../common/Button";
import Input from "../common/Input";

function Register({
  form,
  onChange,
  onSubmit,
  loading = false,
  error = "",
  notice = "",
}) {
  return (
    <form className="auth-card" onSubmit={onSubmit}>
      <div className="auth-card__head">
        <p>Create account</p>
        <h2>Start preparing with AI-powered mock interviews</h2>
      </div>

      <Input
        label="Full name"
        name="full_name"
        placeholder="Rajib Panda"
        value={form.full_name}
        onChange={onChange}
        autoComplete="name"
        required
      />
      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="student@realinterview.dev"
        value={form.email}
        onChange={onChange}
        autoComplete="email"
        required
      />
      <Input
        label="Target role"
        name="target_role"
        placeholder="Frontend Developer"
        value={form.target_role}
        onChange={onChange}
        required
      />
      <Input
        label="Password"
        name="password"
        type="password"
        placeholder="Minimum 8 characters"
        value={form.password}
        onChange={onChange}
        autoComplete="new-password"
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
        {loading ? "Creating account..." : "Register"}
      </Button>
    </form>
  );
}

export default Register;
