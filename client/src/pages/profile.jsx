import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { 
  ArrowLeft, MapPin, Calendar, Mail, Loader2, 
  Edit3, Camera, Link as LinkIcon 
} from "lucide-react";

// --- IMPORTS ---
import EditProfileModal from "../pages/edituserProfile.jsx"; // Ensure this path is correct
import "./dashboard.css"; // Using dashboard CSS for consistency

const Profile = () => {
  const navigate = useNavigate();
  
  // --- STATE ---
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("posts");
  const [isEditOpen, setIsEditOpen] = useState(false); // Controls the Modal

  // --- FETCH DATA ---
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        if (!storedUser) { navigate("/login"); return; }

        const response = await api.get(`/api/dashboard/${storedUser.id}`);
        const data = response.data;

        // Merge backend data with defaults if fields are missing
        setUser({
            ...data.user,
            bio: data.user.bio || "Passionate about technology and hobbies.",
            location: data.user.location || "Earth",
            website: data.user.website || "",
            interests: data.user.interests || ["Photography", "Tech"] 
        });
        
        // Filter posts to show only this user's posts
        const myPosts = data.feed.filter(p => p.author === data.user.name);
        setPosts(myPosts);

      } catch (err) {
        console.error("Error loading profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [navigate]);

  if (loading) return (
    <div style={{height: '100vh', display:'flex', justifyContent:'center', alignItems:'center'}}>
        <Loader2 className="animate-spin text-primary" size={40} />
    </div>
  );

  return (
    <div className="dashboard-container">
      {/* --- HEADER --- */}
      <header className="app-header">
        <div className="container" style={{display:'flex', alignItems:'center', gap:'1rem'}}>
          <button onClick={() => navigate("/dashboard")} className="action-btn" style={{padding:0}}>
            <ArrowLeft size={24} />
          </button>
          <h2>My Profile</h2>
        </div>
      </header>

      <div className="container" style={{maxWidth: '800px', paddingBottom: '4rem'}}>
        
        {user && (
          <div className="card" style={{padding: 0, overflow: 'hidden', position: 'relative'}}>
            
            {/* 1. COVER PHOTO */}
            <div style={{
                height: '180px', 
                background: 'linear-gradient(to right, #6366f1, #a855f7)',
                position: 'relative'
            }}>
                <button style={{
                    position: 'absolute', right: 20, bottom: 20, 
                    background: 'rgba(0,0,0,0.5)', color: 'white', border:'none', 
                    borderRadius: '50%', padding: '8px', cursor: 'pointer'
                }}>
                    <Camera size={18} />
                </button>
            </div>

            {/* 2. PROFILE INFO AREA */}
            <div style={{padding: '0 2rem 2rem 2rem', marginTop: '-55px', textAlign: 'center'}}>
                
                {/* Avatar */}
                <div className="avatar gradient-bg" style={{
                    width: 110, height: 110, fontSize: 40, margin: '0 auto 1rem', 
                    border: '5px solid var(--bg-card)', position: 'relative',
                    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    {typeof user.avatar === 'string' && user.avatar.startsWith('http') ? 
                        <img src={user.avatar} alt={user.name} style={{width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%'}} /> 
                        : user.avatar
                    }
                </div>

                {/* Name & Handle */}
                <h1 style={{fontSize: '2rem', margin: '0 0 0.25rem 0', fontWeight: 800}}>{user.name}</h1>
                <p style={{fontSize: '1rem', color: 'var(--text-secondary)', margin: 0}}>{user.username}</p>

                {/* EDIT BUTTON (Triggers Modal) */}
                <button 
                    className="btn-outline" 
                    onClick={() => setIsEditOpen(true)}
                    style={{marginTop: '1rem', borderRadius: '20px', padding: '0.5rem 1.5rem'}}
                >
                    <Edit3 size={16} style={{marginRight:'8px'}}/> Edit Profile
                </button>

                {/* Bio */}
                <p style={{marginTop: '1.5rem', maxWidth: '600px', marginInline: 'auto', lineHeight: '1.6', color: 'var(--text-main)'}}>
                    {user.bio}
                </p>

                {/* Metadata Icons */}
                <div style={{display:'flex', justifyContent:'center', flexWrap:'wrap', gap:'1.5rem', marginTop:'1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)'}}>
                    {user.location && (
                        <div style={{display:'flex', alignItems:'center', gap:'0.4rem'}}>
                            <MapPin size={16} /> {user.location}
                        </div>
                    )}
                    {user.website && (
                        <div style={{display:'flex', alignItems:'center', gap:'0.4rem'}}>
                            <LinkIcon size={16} /> <a href={`https://${user.website}`} target="_blank" rel="noreferrer" style={{color: 'var(--primary)'}}>{user.website}</a>
                        </div>
                    )}
                    <div style={{display:'flex', alignItems:'center', gap:'0.4rem'}}>
                        <Calendar size={16} /> Joined 2024
                    </div>
                </div>

                {/* Interest Tags */}
                {user.interests && (
                    <div style={{display:'flex', justifyContent:'center', gap:'0.5rem', flexWrap:'wrap', marginTop:'1.5rem'}}>
                        {user.interests.map((tag, i) => (
                            <span key={i} style={{
                                background: 'var(--bg-hover)', color: 'var(--text-secondary)', 
                                padding: '4px 12px', borderRadius: '15px', fontSize: '0.85rem', fontWeight: 600
                            }}>
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Stats Grid */}
                <div className="profile-stats" style={{
                    marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem',
                    display: 'flex', justifyContent: 'space-around'
                }}>
                    <div className="stat-item">
                        <span className="stat-value" style={{fontWeight: 800, fontSize: '1.2rem', display: 'block'}}>{user.stats?.posts || 0}</span>
                        <span className="stat-label" style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Posts</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value" style={{fontWeight: 800, fontSize: '1.2rem', display: 'block'}}>{user.stats?.followers || 0}</span>
                        <span className="stat-label" style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Followers</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value" style={{fontWeight: 800, fontSize: '1.2rem', display: 'block'}}>{user.stats?.communities || 0}</span>
                        <span className="stat-label" style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Communities</span>
                    </div>
                </div>
            </div>
          </div>
        )}

        {/* --- TABS NAVIGATION --- */}
        <div style={{display: 'flex', borderBottom: '1px solid var(--border)', margin: '2rem 0'}}>
            {['posts', 'about', 'saved'].map((tab) => (
                <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                        padding: '1rem 2rem',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: activeTab === tab ? '2px solid var(--primary)' : '2px solid transparent',
                        color: activeTab === tab ? 'var(--primary)' : 'var(--text-secondary)',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        cursor: 'pointer',
                        flex: 1,
                        transition: 'all 0.2s'
                    }}
                >
                    {tab}
                </button>
            ))}
        </div>

        {/* --- TAB CONTENT --- */}
        {activeTab === 'posts' && (
            <div className="posts-container">
                {posts.length > 0 ? (
                    posts.map(post => (
                        <article key={post.id} className="card post-card" style={{marginBottom: '1rem'}}>
                            <div className="post-layout">
                                <div className="avatar gradient-bg">{post.avatar}</div>
                                <div className="post-body" style={{flex: 1}}>
                                    <div className="post-meta">
                                        <span className="author-name">{post.author}</span>
                                        <span>·</span>
                                        <span className="meta-text">{post.time}</span>
                                    </div>
                                    <h3 className="post-title">{post.title}</h3>
                                    {post.imageUrl && (
                                        <img src={post.imageUrl} alt="" style={{width: '100%', borderRadius: '8px', marginTop: '0.5rem'}} />
                                    )}
                                    <p className="post-content">{post.content}</p>
                                </div>
                            </div>
                        </article>
                    ))
                ) : (
                    <div className="card" style={{textAlign:'center', padding:'3rem', color:'var(--text-secondary)'}}>
                        <p>No posts yet.</p>
                    </div>
                )}
            </div>
        )}

        {activeTab === 'about' && (
            <div className="card" style={{padding: '2rem'}}>
                <h3>About Me</h3>
                <p style={{color: 'var(--text-secondary)', lineHeight: 1.6}}>
                    Hello! I'm {user?.name}. I love exploring new hobbies and connecting with people.
                    {user?.bio}
                </p>
            </div>
        )}

        {activeTab === 'saved' && (
            <div className="card" style={{textAlign:'center', padding:'3rem', color:'var(--text-secondary)'}}>
                <p>You haven't saved any posts yet.</p>
            </div>
        )}

      </div>

      {/* --- EDIT PROFILE MODAL --- */}
      {user && (
        <EditProfileModal 
            isOpen={isEditOpen}
            onClose={() => setIsEditOpen(false)}
            currentUser={user}
            onUpdateSuccess={(updatedData) => setUser({...user, ...updatedData})}
        />
      )}

    </div>
  );
};

export default Profile;