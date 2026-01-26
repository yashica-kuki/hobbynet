import React, { useState } from "react";
import api from "../api/axios";
import { useGoogleLogin } from '@react-oauth/google';
import "./register.css";
import { useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const navigate = useNavigate();

  // --- LOGIC TO DECIDE WHERE TO GO ---
  const handleAuthSuccess = (userData) => {
    // Check if user already has hobbies (from backend)
    if (userData.hobbies && userData.hobbies.length > 0) {
        navigate('/dashboard'); // Profile is complete
    } else {
        navigate('/onboarding'); // Profile needs hobby
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.includes("@")) newErrors.email = "Valid email is required";
    if (form.password.length < 6) newErrors.password = "Password min 6 chars";
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = "Passwords do not match";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError("");
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    try {
      const res = await api.post("/users/register", form);
      // Assuming register returns token/user immediately, or we redirect to login
      // If your API logs them in automatically:
      if (res.data.token) {
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('user', JSON.stringify(res.data.user));
          handleAuthSuccess(res.data.user);
      } else {
          // If register just creates account but requires login
          navigate("/login");
      }
    } catch (err) {
      setGeneralError(err.response?.data?.error || "Registration failed.");
    }
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (response) => {
      try {
        const { code } = response;
        const result = await api.post('http://localhost:5000/auth/google', { code });
        
        localStorage.setItem('token', result.data.token);
        localStorage.setItem('user', JSON.stringify(result.data.user));

        // CHECK IF USER NEEDS ONBOARDING
        handleAuthSuccess(result.data.user);

      } catch (error) {
        console.error("Google Register Failed:", error);
        setGeneralError("Google Sign-in failed. Please try again.");
      }
    },
    onError: (error) => console.log(error),
    flow: "auth-code",
  });

  return (
    <div className="register-container">
      <div className="register-card">
        <h2>Join the Community</h2>
        {generalError && <p className="message error" style={{color: 'red'}}>{generalError}</p>}

        <form onSubmit={handleSubmit}>
          
          <div className="google-login-btn" style={{marginBottom: '20px'}}>
            <button type="button" onClick={() => handleGoogleLogin()}>
              Sign up with Google
            </button>
          </div>

          <div style={{textAlign: 'center', margin: '15px 0', color: '#888'}}>OR</div>

          {/* Name */}
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && <p className="error">{errors.name}</p>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && <p className="error">{errors.email}</p>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {errors.password && <p className="error">{errors.password}</p>}
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            />
            {errors.confirmPassword && <p className="error">{errors.confirmPassword}</p>}
          </div>

          <button type="submit" className="btn-submit">Register</button>

          <p style={{marginTop: '15px', textAlign: 'center'}}>
            Already have an account? <button type="button" className="btn-link" onClick={() => navigate('/login')} style={{background:'none', border:'none', color:'blue', cursor:'pointer', textDecoration:'underline'}}>Login</button>
          </p>
        </form>
      </div>
    </div>
  );
}