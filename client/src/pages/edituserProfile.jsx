import React, { useState } from "react";
import { X, Save, Loader2 } from "lucide-react";
import api from "../api/axios";
import "../pages/CreatePostModal.css"; // Reuse your existing modal styles

const EditProfileModal = ({ isOpen, onClose, currentUser, onUpdateSuccess }) => {
  const [formData, setFormData] = useState({
    name: currentUser?.name || "",
    bio: currentUser?.bio || "",
    location: currentUser?.location || "",
    website: currentUser?.website || "",
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.put("/users/profile/update", {
        userId: currentUser.id,
        ...formData
      });
      
      // Update local storage so the header updates immediately
      const lsUser = JSON.parse(localStorage.getItem("user"));
      localStorage.setItem("user", JSON.stringify({ ...lsUser, ...res.data }));
      
      onUpdateSuccess(res.data); // Refresh parent state
      onClose();
    } catch (err) {
      alert("Failed to update profile.", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Edit Profile</h3>
          <button onClick={onClose} className="close-btn"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
          
          <div className="form-group">
            <label>Full Name</label>
            <input 
              className="form-input" 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
            />
          </div>

          <div className="form-group">
            <label>Bio</label>
            <textarea 
              className="form-textarea" 
              rows="3"
              placeholder="Tell us about yourself..."
              value={formData.bio} 
              onChange={(e) => setFormData({...formData, bio: e.target.value})} 
              style={{ minHeight: '80px' }}
            />
          </div>

          <div className="form-group">
            <label>Location</label>
            <input 
              className="form-input" 
              placeholder="e.g. New York, NY"
              value={formData.location} 
              onChange={(e) => setFormData({...formData, location: e.target.value})} 
            />
          </div>

          <div className="form-group">
            <label>Website</label>
            <input 
              className="form-input" 
              placeholder="Your portfolio link"
              value={formData.website} 
              onChange={(e) => setFormData({...formData, website: e.target.value})} 
            />
          </div>

          <div className="modal-footer" style={{ marginTop: '1rem', padding: 0, background: 'none', border: 'none' }}>
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> Save Changes</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;