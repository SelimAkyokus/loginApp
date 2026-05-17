import { useNavigate } from "react-router-dom";
import { AuthForm } from "./AuthForm.jsx";
import { useAuth } from "../state/AuthContext.jsx";

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleLogin(credentials) {
    await login(credentials);
    navigate("/", { replace: true });
  }

  return (
    <AuthForm
      title="Welcome back"
      subtitle="Sign in to continue to your dashboard."
      submitLabel="Sign in"
      switchText="New here?"
      switchLabel="Create an account"
      switchTo="/register"
      onSubmit={handleLogin}
    />
  );
}
