import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight, 
  Star, 
  Heart, 
  Zap, 
  Palette, 
  Code, 
  Camera, 
  Gamepad2, 
  Music, 
  Sprout, 
  Sun, 
  Moon 
} from "lucide-react";
import './home.css'; 

const Home = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState(null); // Track login status

  // Check for User & Dark Mode on Mount
  useEffect(() => {
    // 1. Check Dark Mode
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }

    // 2. Check Login Status
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, [darkMode]);

  const toggleDark = () => {
    setDarkMode(!darkMode);
  };

  const categories = [
    { name: "Art & Drawing", icon: Palette, colorClass: "icon-pink" },
    { name: "Programming", icon: Code, colorClass: "icon-violet" },
    { name: "Photography", icon: Camera, colorClass: "icon-rose" },
    { name: "Gaming", icon: Gamepad2, colorClass: "icon-orange" },
    { name: "Music", icon: Music, colorClass: "icon-blue" },
    { name: "Gardening", icon: Sprout, colorClass: "icon-green" },
  ];

  const users = [
    { name: "Aryan", role: "Painter", img: "https://i.pravatar.cc/100?img=5" },
    { name: "Meera", role: "Coder", img: "https://i.pravatar.cc/100?img=20" },
    { name: "Vikram", role: "Musician", img: "https://i.pravatar.cc/100?img=12" },
    { name: "Sarah", role: "Gamer", img: "https://i.pravatar.cc/100?img=32" },
  ];

  return (
    <div className={`app-container ${darkMode ? 'dark' : ''}`}>
      
      {/* HEADER */}
      <header className="main-header">
        <div className="container header-content">
          <div className="logo-section">
            <Sparkles className="icon-logo" />
            <span className="logo-text">Hobbynet</span>
          </div>

          <nav className="nav-links">
            <Link to="/">Home</Link>
            {/* FIX: Only show Dashboard link if logged in */}
            {user && <Link to="/dashboard">Dashboard</Link>}
            <Link to="/explore">Explore</Link>
            <Link to="/about">About</Link>
          </nav>

          <div className="header-actions">
            {/* Theme Toggle */}
            <label className="ui-switch">
              <input 
                type="checkbox" 
                checked={darkMode} 
                onChange={toggleDark} 
              />
              <div className="slider">
                <div className="circle"></div>
              </div>
            </label>

            {/* FIX: Conditional Buttons based on login status */}
            {user ? (
              <Link to="/dashboard">
                <button className="btn">
                    <span className="btn-text-one">Dashboard</span>
                    <span className="btn-text-two">Let's Go!</span>
                </button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                    <button className="btn">
                        <span className="btn-text-one">Login</span>
                        <span className="btn-text-two">Hobbyist!</span>
                    </button>
                </Link>

                <Link to="/register">
                    <button className="btn">
                        <span className="btn-text-one">Register</span>
                        <span className="btn-text-two">Great!</span>
                    </button>
                </Link>
              </>
            )}

          </div>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="hero-section">
          <div className="bg-glow bg-glow-1"></div>
          <div className="bg-glow bg-glow-2"></div>
          
          <div className="container hero-content">
            <div className="badge">
              <Star size={16} /> Join fellow hobbyists worldwide
            </div>
            
            <h1 className="hero-title">
              Find your tribe, <br />
              <span className="gradient-text">follow your passion</span>
            </h1>
            
            <div className="search-wrapper">
                <input 
                  type="text" 
                  placeholder="Search your passion..." 
                  className="hero-search"
                />
                <button className="search-btn">Search</button>
            </div>

            <div className="hero-cta">
              {/* FIX: Direct to Dashboard if logged in, Register if not */}
              <Link to={user ? "/dashboard" : "/register"}>
                <button className="cta-btn">
                  {user ? "Go to Dashboard" : "Get Started"} <ArrowRight size={20} />
                </button>
              </Link>
            </div>
          </div>
        </section>

        {/* CATEGORIES */}
        <section className="section categories-section">
          <div className="container">
            <div className="section-header">
              <h2>Popular Hobby Categories</h2>
              <p>Dive into communities built around what you love.</p>
            </div>
            
            <div className="grid-container">
              {categories.map((cat) => (
                <div key={cat.name} className="card category-card">
                  <div className={`icon-box ${cat.colorClass}`}>
                    <cat.icon size={28} />
                  </div>
                  <h3>{cat.name}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* USERS */}
        <section className="section user-section">
          <div className="container">
            <div className="section-header">
              <h2>Meet Fellow Hobbyists</h2>
              <p>Connect with creators and enthusiasts just like you.</p>
            </div>

            <div className="grid-container user-grid">
              {users.map((user) => (
                <div key={user.name} className="card user-card">
                  <div className="user-avatar-wrapper">
                    <img src={user.img} alt={user.name} />
                    <div className="online-dot"></div>
                  </div>
                  <h3>{user.name}</h3>
                  <div className="user-role">
                    <Heart size={12} /> {user.role}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA CARD */}
        <section className="section cta-section">
          <div className="container">
            <div className="cta-card-gradient">
              <Zap size={64} className="cta-icon" />
              <h2>Ready to start your journey?</h2>
              <p>Join thousands of hobbyists sharing their passions every day on Hobbynet.</p>
              <Link to="/register">
                <button className="white-btn">Create Free Account</button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="main-footer">
        <div className="container footer-content">
          <div className="logo-section">
            <Sparkles className="icon-logo" size={20} />
            <span>Hobbynet</span>
          </div>
          <p>© 2024 Hobbynet. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
};

export default Home;