import { useState } from "react";
import { useNavigate ,Link} from "react-router-dom";  // <-- add this
import api from "../services/api";  // <-- remove { login } line

function Login({ onLoginSuccess }) {
  const navigate = useNavigate();  // <-- add this
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", form);
      const token = res.data;  // backend returns token string[file:4]

      localStorage.setItem("token", token);
      localStorage.setItem("username", form.email);  // <-- for dashboard[file:4]

      setSuccess("Login successful!");
      onLoginSuccess && onLoginSuccess();

      // Navigate to dashboard after 1 second
      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);

    } catch (err) {
      if (err.response) {
        setError(err.response.data);
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Login</h2>
      <h1>New User? <Link to="/signup"> Signup</Link></h1>
      <form onSubmit={handleSubmit}>
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {success && (
        <input
          type="text"
          readOnly
          value={success}
          style={{ marginTop: "10px", borderColor: "green", color: "green" }}
        />
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

export default Login;
