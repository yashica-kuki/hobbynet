import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SearchBar from '../pages/searchBar'; 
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
  Sprout 
} from "lucide-react";
import './home.css'; 

const Home = () => {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || false;
  });
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Sync theme with body and storage
    if (darkMode) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('theme', 'light');
    }

    // Auth check
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("User data sync error", e);
      }
    }
  }, [darkMode]);

  const toggleDark = () => setDarkMode(!darkMode);

  const categories = [
    { name: "Art & Drawing", icon: Palette, colorClass: "icon-pink" },
    { name: "Programming", icon: Code, colorClass: "icon-violet" },
    { name: "Photography", icon: Camera, colorClass: "icon-rose" },
    { name: "Gaming", icon: Gamepad2, colorClass: "icon-orange" },
    { name: "Music", icon: Music, colorClass: "icon-blue" },
    { name: "Gardening", icon: Sprout, colorClass: "icon-green" },
  ];

  const featuredUsers = [
    { name: "Aryan", role: "Painter", img: "https://i.pravatar.cc/100?img=5" },
    { name: "Meera", role: "Coder", img: "https://i.pravatar.cc/100?img=20" },
    { name: "Vikram", role: "Musician", img: "https://i.pravatar.cc/100?img=12" },
    { name: "Sarah", role: "Gamer", img: "https://i.pravatar.cc/100?img=32" },
  ];

  return (
    <div className={`app-container ${darkMode ? 'dark' : ''}`}>
      
      <header className="main-header">
        <div className="container header-content">
          <div className="logo-section">
            <Sparkles className="icon-logo" />
            <span className="logo-text">Hobbynet</span>
          </div>

          <nav className="nav-links">
            <Link to="/">Home</Link>
            {user && <Link to="/dashboard">Dashboard</Link>}
            <Link to="/explore">Explore</Link>
          </nav>

          <div className="header-actions">
            <label className="ui-switch">
              <input type="checkbox" checked={darkMode} onChange={toggleDark} />
              <div className="slider"><div className="circle"></div></div>
            </label>

            {user ? (
              <Link to="/dashboard">
                <button className="btn">
                  <span className="btn-text-one">Dashboard</span>
                  <span className="btn-text-two">Go!</span>
                </button>
              </Link>
            ) : (
              <div className="auth-btns">
                <Link to="/login"><button className="btn mr-2">Login</button></Link>
                <Link to="/register"><button className="btn">Join Free</button></Link>
              </div>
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
              <Star size={16} /> Connecting {user ? user.username : 'Hobbyists'} worldwide
            </div>
            
            <h1 className="hero-title">
              Find your tribe, <br />
              <span className="gradient-text">follow your passion</span>
            </h1>
            
            {/* SEARCH COMPONENT WRAPPER */}
            <div className="search-outer-wrapper">
                <SearchBar />
            </div>

            <div className="hero-cta">
              <Link to={user ? "/dashboard" : "/register"}>
                <button className="cta-btn">
                  Explore Communities <ArrowRight size={20} />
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
              <p>Join communities built around your favorite activities.</p>
            </div>
            <div className="grid-container">
              {categories.map((cat) => (
                <div key={cat.name} className="card category-card">
                  <div className={`icon-box ${cat.colorClass}`}><cat.icon size={28} /></div>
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
            </div>
            <div className="grid-container user-grid">
              {featuredUsers.map((item) => (
                <div key={item.name} className="card user-card">
                  <div className="user-avatar-wrapper">
                    <img src={item.img} alt={item.name} />
                  </div>
                  <h3>{item.name}</h3>
                  <div className="user-role"><Heart size={12} /> {item.role}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section cta-section">
          <div className="container text-center">
            <div className="cta-card-gradient">
              <Zap size={48} className="cta-icon mb-4" />
              <h2>Ready to share your hobby?</h2>
              <Link to="/register"><button className="white-btn mt-4">Create Account</button></Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="main-footer">
        <div className="container footer-content">
          <p>© 2026 Hobbynet. Made with passion.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;