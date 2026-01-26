import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom"; 
import api from "../api/axios";
import {
    Users, TrendingUp, Plus, Search, Heart,
    MessageCircle, Share2, LogOut, X, Hash, Sparkles, Compass,
    Palette, Code, Laptop, Camera, Music, Gamepad2, Loader2, 
    Image as ImageIcon
} from "lucide-react";

// --- IMPORTS ---
import UploadModal from "../pages/upload"; // Check if this path matches your folder structure
import CommentSection from "../pages/CommentSection"; // <--- ENSURE THIS IMPORT IS CORRECT
import "./dashboard.css";
import "./CreatePostModal.css";

const ICON_MAP = {
    Hash, Sparkles, Compass, Users, Palette, Code, Laptop,
    Camera, Music, Gamepad2, Default: Hash
};

// --- HEADER ---
const Header = ({ user, onLogout }) => (
    <header className="app-header">
        <div className="container header-content">
            <Link 
                to="/" 
                className="logo-section" 
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', cursor: 'pointer' }}
            >
                <Sparkles size={24} className="text-primary" style={{ color: 'var(--primary)' }} />
                <h2>HobbyNet</h2>
            </Link>

            {user && (
                <div className="header-user">
                    <div className="user-info">
                        <div className="user-name">{user.name}</div>
                        <div className="user-handle">{user.username}</div>
                    </div>
                    <div className="avatar gradient-bg">{user.avatar}</div>
                    <button onClick={onLogout} className="icon-btn ghost" title="Logout" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                        <LogOut size={20} color="var(--text-muted)" />
                    </button>
                </div>
            )}
        </div>
    </header>
);

// --- CREATE POST MODAL ---
const CreatePostModal = ({ isOpen, onClose, communities, userId, onPostCreated }) => {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [communityId, setCommunityId] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [showUpload, setShowUpload] = useState(false);
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!communityId) return alert("Please select a community");
        setLoading(true);
        try {
            await api.post("/api/post/create", { 
                title, 
                content, 
                communityId, 
                userId,
                imageUrl 
            });
            onPostCreated(); 
            handleClose();
        } catch (err) { 
            alert("Failed to post", err); 
        } finally { 
            setLoading(false); 
        }
    };

    const handleClose = () => {
        setTitle(""); 
        setContent(""); 
        setCommunityId(""); 
        setImageUrl("");
        onClose();
    };

    const handleUploadComplete = (response) => {
        if(response && response.url) {
            setImageUrl(response.url);
        }
        setShowUpload(false);
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h3>Create Post</h3>
                    <button onClick={handleClose} className="close-btn"><X size={24} /></button>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <input className="form-input" placeholder="Give your post a catchy title..." value={title} onChange={e => setTitle(e.target.value)} required />
                    
                    <textarea className="form-textarea" rows="4" placeholder="Share your thoughts..." value={content} onChange={e => setContent(e.target.value)} required />

                    {/* Image Preview Area */}
                    {imageUrl && (
                        <div className="image-preview-container">
                            <img src={imageUrl} alt="Preview" className="image-preview" />
                            <button 
                                type="button"
                                className="remove-image-btn"
                                onClick={() => setImageUrl("")}
                            >
                                <X size={16} />
                            </button>
                        </div>
                    )}

                    <div className="modal-footer">
                        <div className="footer-left">
                            <select className="form-select" value={communityId} onChange={e => setCommunityId(e.target.value)} required>
                                <option value="">Select a Community</option>
                                {communities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>

                            <button 
                                type="button" 
                                className="icon-btn-outline" 
                                onClick={() => setShowUpload(true)} 
                                title="Add Image"
                            >
                                <Camera size={20} />
                            </button>
                        </div>

                        <div className="footer-right">
                            <button type="button" onClick={handleClose} className="btn-ghost">Cancel</button>
                            <button type="submit" className="btn-primary" disabled={loading}>{loading ? "Posting..." : "Post Now"}</button>
                        </div>
                    </div>
                </form>
            </div>

            {showUpload && (
                <UploadModal 
                    open={showUpload} 
                    onClose={() => setShowUpload(false)}
                    onComplete={handleUploadComplete}
                    title={`post_${Date.now()}`} 
                />
            )}
        </div>
    );
};

// --- DASHBOARD ---
const Dashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [myCommunities, setMyCommunities] = useState([]);
    const [posts, setPosts] = useState([]);
    const [trending, setTrending] = useState([]);
    const [discover, setDiscover] = useState([]);
    
    // UI State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeCommentPostId, setActiveCommentPostId] = useState(null); // <--- 1. TRACK ACTIVE COMMENT SECTION

    const fetchData = useCallback(async () => {
        try {
            const storedUser = JSON.parse(localStorage.getItem("user"));
            if (!storedUser?.id) { navigate("/login"); return; }
            
            const res = await api.get(`/api/dashboard/${storedUser.id}`);
            setUser(res.data.user);
            setMyCommunities(res.data.myCommunities || []);
            setPosts(res.data.feed || []);
            setTrending(res.data.trending || []);
            setDiscover(res.data.discover || []);
        } catch (err) { 
            console.error(err); 
        } finally { 
            setLoading(false); 
        }
    }, [navigate]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleJoin = async (communityId) => {
        try { 
            await api.post("/api/community/join", { userId: user.id, communityId }); 
            alert("Joined!"); 
            fetchData(); 
        } catch (err) { 
            alert("Error joining community", err); 
        }
    };

    const handleLike = async (postId) => {
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 } : p));
        try { await api.post("/api/post/like", { userId: user.id, postId }); } catch (err) { console.error(err); }
    };

    const renderIcon = (name) => { const I = ICON_MAP[name] || ICON_MAP.Default; return <I size={18} color="white" />; };

    const filteredPosts = posts.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.community.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}><Loader2 className="animate-spin text-primary" size={40} /></div>;

    return (
        <div className="dashboard-container">
            <Header user={user} onLogout={() => { localStorage.clear(); navigate("/login"); }} />

            <div className="container main-content">
                <div className="dashboard-grid">

                    {/* LEFT SIDEBAR */}
                    <aside className="sidebar left-sidebar">
                        {user && (
                            <div className="profile-3d-wrapper" onClick={() => navigate("/profile")}>
                                <div className="profile-3d-card">
                                    <div className="profile-3d-avatar-box">
                                        <div className="avatar gradient-bg">
                                            {typeof user.avatar === 'string' && user.avatar.startsWith('http') ? 
                                                <img src={user.avatar} alt={user.name} style={{width:'100%', height:'100%', objectFit:'cover', borderRadius:'12px'}} /> 
                                                : user.avatar
                                            }
                                        </div>
                                    </div>
                                    <div className="profile-3d-content">
                                        <span className="profile-3d-name">{user.name}</span>
                                        <span className="profile-3d-handle">{user.username}</span>
                                        <div className="profile-3d-stats">
                                            <div className="p3d-stat"><span className="p3d-val">{user.stats.communities}</span><span className="p3d-lbl">Clubs</span></div>
                                            <div className="p3d-stat"><span className="p3d-val">{user.stats.posts}</span><span className="p3d-lbl">Posts</span></div>
                                            <div className="p3d-stat"><span className="p3d-val">{user.stats.followers}</span><span className="p3d-lbl">Friends</span></div>
                                        </div>
                                        <span className="profile-3d-action">View Profile</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="card">
                            <div className="card-header">
                                <Users size={16} className="text-primary" />
                                <h3>My Clubs</h3>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                {myCommunities.map(c => (
                                    <button key={c.id} className="list-item">
                                        <div className="icon-box" style={{ backgroundColor: c.colorHex || '#6366f1', width: 32, height: 32, borderRadius: 8, fontSize: 14 }}>{renderIcon(c.iconName)}</div>
                                        <div><p className="item-name">{c.name}</p></div>
                                    </button>
                                ))}
                                {myCommunities.length === 0 && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No clubs yet.</p>}
                            </div>
                        </div>
                    </aside>

                    {/* CENTER FEED */}
                    <main className="feed-column">
                        <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div className="search-wrapper" style={{ marginBottom: 0 }}>
                                <Search size={18} color="var(--text-muted)" />
                                <input className="search-input" placeholder="Search topics..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                            </div>
                            <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
                                <Plus size={18} /> <span style={{ display: 'none', '@media (min-width: 768px)': { display: 'inline' } }}>Create</span>
                            </button>
                        </div>

                        <div className="posts-container">
                            {filteredPosts.map(post => (
                                <article key={post.id} className="card post-card">
                                    <div className="post-layout">
                                        <div className="avatar gradient-bg" style={{ width: 42, height: 42 }}>
                                            {typeof post.avatar === 'string' && post.avatar.startsWith('http') ? (
                                                <img 
                                                    src={post.avatar} 
                                                    alt={post.author} 
                                                    loading="lazy" 
                                                    width="42" height="42" 
                                                    style={{ borderRadius: '12px', objectFit: 'cover' }} 
                                                />
                                            ) : ( post.avatar )}
                                        </div>
                                        
                                        <div style={{ flex: 1 }}>
                                            <div className="post-meta">
                                                <span className="author-name">{post.author}</span>
                                                <span>in</span>
                                                <span className="community-tag" style={{ color: post.communityColor, background: `${post.communityColor}20` }}>{post.community}</span>
                                                <span>•</span>
                                                <span>{post.time}</span>
                                            </div>
                                            <h3 className="post-title">{post.title}</h3>
                                            
                                            {post.imageUrl && (
                                                <div style={{ margin: '0.75rem 0', borderRadius: '12px', overflow: 'hidden' }}>
                                                    <img 
                                                        src={post.imageUrl} 
                                                        alt={post.title} 
                                                        style={{ width: '100%', maxHeight: '400px', objectFit: 'cover' }} 
                                                    />
                                                </div>
                                            )}
                                            
                                            <p className="post-content">{post.content}</p>
                                        </div>
                                    </div>

                                    {/* --- 2. UPDATED ACTION BAR WITH COMMENT TOGGLE --- */}
                                    <div className="post-actions">
                                        <button className={`action-btn ${post.isLiked ? 'active' : ''}`} onClick={() => handleLike(post.id)}>
                                            <Heart size={18} className={post.isLiked ? 'fill-current' : ''} /> {post.likes}
                                        </button>
                                        
                                        <button 
                                            className={`action-btn ${activeCommentPostId === post.id ? 'active' : ''}`}
                                            onClick={() => setActiveCommentPostId(activeCommentPostId === post.id ? null : post.id)}
                                        >
                                            <MessageCircle size={18} /> {post.comments} Comments
                                        </button>
                                        
                                        <button className="action-btn"><Share2 size={18} /> Share</button>
                                    </div>

                                    {/* --- 3. COMMENT SECTION (CONDITIONAL RENDER) --- */}
                                    {activeCommentPostId === post.id && (
                                        <CommentSection postId={post.id} currentUser={user} />
                                    )}
                                </article>
                            ))}
                            
                            {/* Empty State */}
                            {filteredPosts.length === 0 && (
                                <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
                                    <div style={{ marginBottom: '2rem' }}>
                                        <Users size={48} color="var(--primary)" style={{ marginBottom: '1rem', opacity: 0.8 }} />
                                        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem' }}>Your feed is empty</h3>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Join a community to see what's happening!</p>
                                    </div>
                                    
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', textAlign: 'left' }}>
                                        {discover.map(item => (
                                            <div key={item.id} className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    <div className="icon-box" style={{ backgroundColor: item.colorHex || '#10b981', width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        {renderIcon(item.iconName)}
                                                    </div>
                                                    <div style={{overflow: 'hidden'}}>
                                                        <p className="item-name" style={{ fontSize: '0.95rem', margin: 0 }}>{item.name}</p>
                                                    </div>
                                                </div>
                                                <button className="btn-primary" style={{ width: '100%', borderRadius: '8px', padding: '0.5rem' }} onClick={() => handleJoin(item.id)}>
                                                    Join Club
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </main>

                    {/* RIGHT SIDEBAR */}
                    <aside className="sidebar right-sidebar">
                        <div className="card">
                            <div className="card-header">
                                <TrendingUp size={16} className="text-primary" />
                                <h3>Trending Now</h3>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {trending.map((t, i) => (
                                    <div key={i} className="list-item" style={{ cursor: 'default' }}>
                                        <div style={{ color: 'var(--text-secondary)', fontWeight: 'bold', width: 20 }}>#{i + 1}</div>
                                        <div>
                                            <p className="item-name">{t.name}</p>
                                            <p className="item-sub">{t.count} posts today</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <Compass size={16} className="text-primary" />
                                <h3>Discover</h3>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {discover.map(item => (
                                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div className="icon-box" style={{ backgroundColor: item.colorHex || '#10b981', width: 36, height: 36, borderRadius: 10, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', color:'white' }}>
                                                {renderIcon(item.iconName)}
                                            </div>
                                            <div>
                                                <p className="item-name" style={{ fontSize: '0.9rem' }}>{item.name}</p>
                                                <p className="item-sub">Community</p>
                                            </div>
                                        </div>
                                        <button className="btn-outline" onClick={() => handleJoin(item.id)}>Join</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </aside>

                </div>
            </div>

            <CreatePostModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                communities={myCommunities} 
                userId={user?.id} 
                onPostCreated={fetchData} 
            />
        </div>
    );
};

export default Dashboard;