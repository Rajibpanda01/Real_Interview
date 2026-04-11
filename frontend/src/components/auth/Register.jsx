import Button from "../common/Button";
import Input from "../common/Input";

function Register({ form, onChange, onSubmit, loading = false }) {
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
      />
      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="student@realinterview.dev"
        value={form.email}
        onChange={onChange}
      />
      <Input
        label="Target role"
        name="target_role"
        placeholder="Frontend Developer"
        value={form.target_role}
        onChange={onChange}
      />
      <Input
        label="Password"
        name="password"
        type="password"
        placeholder="Minimum 8 characters"
        value={form.password}
        onChange={onChange}
      />

      <Button href="#" className={loading ? "is-disabled" : ""}>
        {loading ? "Creating account..." : "Register"}
      </Button>
    </form>
  );
}

export default Register;
