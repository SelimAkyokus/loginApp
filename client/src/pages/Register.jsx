import { useNavigate } from "react-router-dom";
import { AuthForm } from "./AuthForm.jsx";
import { useAuth } from "../state/AuthContext.jsx";

export function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  async function handleRegister(credentials) {
    await register(credentials);
    navigate("/", { replace: true });
  }

  return (
    <AuthForm
      title="Create your account"
      subtitle="Register once and your session will stay active locally."
      submitLabel="Create account"
      switchText="Already registered?"
      switchLabel="Sign in"
      switchTo="/login"
      onSubmit={handleRegister}
    />
  );
}
