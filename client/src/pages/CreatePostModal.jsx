import React, { useState } from "react";
import api from "../api/axios"; // Adjust path if your api folder is elsewhere
import { X, Camera, Image as ImageIcon } from "lucide-react"; 
import UploadModal from "./upload"; // Imports your Cloudinary Upload component
import "./CreatePostModal.css"; // Ensure this file exists (see below)

const CreatePostModal = ({ isOpen, onClose, communities, userId, onPostCreated }) => {
    // --- Form States ---
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [communityId, setCommunityId] = useState("");
    
    // --- Image Upload States ---
    const [imageUrl, setImageUrl] = useState("");
    const [showUpload, setShowUpload] = useState(false);
    
    // --- UI States ---
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (!isOpen) return null;

    // --- Handlers ---

    const handleClose = () => {
        // Reset all states when closing
        setTitle(""); 
        setContent(""); 
        setCommunityId(""); 
        setImageUrl(""); 
        setError("");
        onClose();
    };

    const handleUploadComplete = (response) => {
        // Cloudinary returns the full object. We need 'secure_url'.
        if (response && response.secure_url) {
            setImageUrl(response.secure_url);
        }
        setShowUpload(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Basic Validation
        if (!communityId) {
            setError("Please select a community.");
            return;
        }
        if (!title.trim() || !content.trim()) {
            setError("Title and content are required.");
            return;
        }

        setLoading(true);

        try {
            // Send data to Backend
            await api.post("/api/post/create", { 
                title, 
                content, 
                communityId: parseInt(communityId), 
                userId: parseInt(userId),
                imageUrl // Send the Cloudinary URL
            });

            // Success: Refresh feed and close modal
            onPostCreated(); 
            handleClose();
        } catch (err) { 
            console.error("Post Error:", err);
            setError("Failed to create post. Please try again.");
        } finally { 
            setLoading(false); 
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                
                {/* --- HEADER --- */}
                <div className="modal-header">
                    <h3>Create Post</h3>
                    <button onClick={handleClose} className="close-btn" type="button">
                        <X size={24} />
                    </button>
                </div>
                
                {/* --- BODY --- */}
                <form onSubmit={handleSubmit}>
                    
                    {/* Title Input */}
                    <input 
                        className="form-input" 
                        placeholder="Give your post a catchy title..." 
                        value={title} 
                        onChange={e => setTitle(e.target.value)} 
                        maxLength={100}
                        autoFocus
                    />
                    
                    {/* Content Input */}
                    <textarea 
                        className="form-textarea" 
                        rows="5" 
                        placeholder="Share your thoughts, tips, or questions..." 
                        value={content} 
                        onChange={e => setContent(e.target.value)} 
                    />

                    {/* Image Preview Area */}
                    {imageUrl && (
                        <div className="image-preview-container">
                            <img src={imageUrl} alt="Preview" className="image-preview" />
                            <button 
                                type="button"
                                className="remove-image-btn"
                                onClick={() => setImageUrl("")}
                                title="Remove Image"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && <p className="error-text">{error}</p>}

                    {/* Footer Actions */}
                    <div className="modal-footer">
                        
                        <div className="footer-left">
                            <select 
                                className="form-select" 
                                value={communityId} 
                                onChange={e => setCommunityId(e.target.value)} 
                            >
                                <option value="">Select a Community</option>
                                {communities.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>

                            {/* Upload Trigger Button */}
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
                            <button type="button" onClick={handleClose} className="btn-ghost">
                                Cancel
                            </button>
                            <button type="submit" className="btn-primary" disabled={loading}>
                                {loading ? "Posting..." : "Post Now"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* --- NESTED UPLOAD MODAL --- */}
            {showUpload && (
                <UploadModal 
                    open={showUpload} 
                    onClose={() => setShowUpload(false)}
                    onComplete={handleUploadComplete}
                    title={`post_${Date.now()}`} // Unique ID for the file
                />
            )}
        </div>
    );
};

export default CreatePostModal;