import Button from "../common/Button";
import Input from "../common/Input";

function OTP({ value, onChange, onSubmit, loading = false }) {
  return (
    <form className="auth-card auth-card--compact" onSubmit={onSubmit}>
      <div className="auth-card__head">
        <p>Verify access</p>
        <h2>Enter the one-time code sent to your email</h2>
      </div>

      <Input
        label="One-time passcode"
        name="otp"
        placeholder="000000"
        value={value}
        onChange={onChange}
        maxLength={6}
        required
      />

      <Button type="submit" disabled={loading}>
        {loading ? "Verifying..." : "Verify code"}
      </Button>
    </form>
  );
}

export default OTP;
