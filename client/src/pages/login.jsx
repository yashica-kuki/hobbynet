import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import api from "../api/axios";
import './login.css'

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/users/login', { email, password });
            
            // --- FIX START: Save User Details ---
            localStorage.setItem('token', response.data.token);
            // We must save the user object as a string so Dashboard can read the ID
            localStorage.setItem('user', JSON.stringify(response.data.user)); 
            // --- FIX END ---

            setError("");
            navigate("/dashboard"); // Redirect specifically to dashboard
        } catch (error) {
            if (error.response) {
                if (error.response.data?.error) {
                    setError(error.response.data.error);
                } else {
                    setError("Login failed. Please try again.");
                }
            } else if (error.request) {
                setError("Server not responding. Please try again later.");
            } else {
                setError("Something went wrong. Please try again.");
            }
        }
    };

    const handleGoogleLogin = useGoogleLogin({
        onSuccess: async (response) => {
            try {
                // Step 1: Get the code from Google
                const { code } = response;
                
                // Step 2: Send code to YOUR backend
                const result = await api.post('http://localhost:5000/auth/google', {
                    code, 
                });
                
                console.log("Backend login success:", result.data);
                navigate('/');
            } catch (error) {
                console.error("Backend login failed:", error);
            }
        },
        onError: (error) => console.log(error),
        flow: "auth-code", // Keeps returning a code
    });

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour >= 19 || hour < 6) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    }, []);

    return (
        <div className="login-container">
            <form onSubmit={handleSubmit}>
                <h2>Login</h2>
                <div className="form-group">
                    <label htmlFor="email">Email </label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Password </label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
                </div>
                <div className="submit-btn">
                    <button type="submit">Submit</button>
                </div>
                <div className="google-login-btn">
                    <button type="button" onClick={handleGoogleLogin}>Login with Google</button>
                </div>
                {error && <p className="error-msg">{error}</p>}
            </form>
        </div>    
    );
};

export default Login;