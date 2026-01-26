import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "./register.css"; // Reusing your existing styles

const Onboarding = () => {
  const navigate = useNavigate();
  const [hobbyName, setHobbyName] = useState("");
  const [existingHobbies, setExistingHobbies] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. Check if user is logged in
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) navigate("/login");
    
    // Fetch suggestions for the dropdown
    const fetchHobbies = async () => {
        try {
            const res = await api.get("/users/hobbies");
            setExistingHobbies(res.data);
        } catch (err) { console.error(err); }
    };
    fetchHobbies();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const user = JSON.parse(localStorage.getItem("user"));

    try {
      // 2. Send update to backend
      const res = await api.put("/users/onboarding", {
        userId: user.id,
        hobbyName: hobbyName
      });

      // 3. Update LocalStorage with the new data (important!)
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // 4. Finally, go to Dashboard
      navigate("/dashboard");
    } catch (err) {
      alert("Failed to save details. Please try again.", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card" style={{ textAlign: 'center' }}>
        <h2>One Last Thing!</h2>
        <p style={{ color: '#666', marginBottom: '2rem' }}>
          Tell us what you love doing so we can find the right clubs for you.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ textAlign: 'left' }}>
            <label>What is your primary hobby?</label>
            <input
              list="hobby-options"
              type="text"
              className="form-input"
              placeholder="e.g. Photography, Coding, Chess..."
              value={hobbyName}
              onChange={(e) => setHobbyName(e.target.value)}
              required
              autoFocus
            />
            <datalist id="hobby-options">
              {existingHobbies.map((h, i) => <option key={i} value={h.name} />)}
            </datalist>
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? "Saving..." : "Get Started"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;