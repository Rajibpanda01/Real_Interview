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
        <p>New user sign up</p>
        <h2>Create your account first, then log in</h2>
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
        helperText="Use this email later when you log in."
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
        helperText="After signup, use this same password on the login page."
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
        {loading ? "Creating account..." : "Sign up"}
      </Button>
    </form>
  );
}

export default Register;
