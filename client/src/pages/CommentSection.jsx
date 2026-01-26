import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Send, Loader2 } from 'lucide-react';

const CommentSection = ({ postId, currentUser }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Fetch comments when this section opens
    useEffect(() => {
        const fetchComments = async () => {
            try {
                const res = await api.get(`/api/posts/${postId}/comments`);
                setComments(res.data);
            } catch (err) {
                console.error("Failed to load comments", err);
            } finally {
                setLoading(false);
            }
        };
        fetchComments();
    }, [postId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        
        setSubmitting(true);
        try {
            const res = await api.post(`/api/posts/${postId}/comments`, {
                userId: currentUser.id,
                content: newComment
            });
            // Add the new comment to the list immediately
            setComments([res.data, ...comments]);
            setNewComment("");
        } catch (err) {
            alert("Failed to post comment", err);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="comment-section">
            {/* Input Form */}
            <form onSubmit={handleSubmit} className="comment-form">
                <input 
                    type="text" 
                    placeholder="Write a comment..." 
                    className="comment-input"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                />
                <button type="submit" disabled={submitting || !newComment.trim()} className="comment-submit-btn">
                    {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
            </form>

            {/* List */}
            <div className="comments-list">
                {loading ? (
                    <div className="loading-comments"><Loader2 className="animate-spin" /> Loading comments...</div>
                ) : comments.length === 0 ? (
                    <p className="no-comments">No comments yet. Be the first!</p>
                ) : (
                    comments.map(comment => (
                        <div key={comment.id} className="comment-item">
                            <div className="comment-avatar">
                                {comment.author.avatar && comment.author.avatar.startsWith('http') ? 
                                    <img src={comment.author.avatar} alt={comment.author.name} /> : 
                                    <div className="avatar-placeholder">{comment.author.name[0]}</div>
                                }
                            </div>
                            <div className="comment-bubble">
                                <div className="comment-header">
                                    <span className="comment-author">{comment.author.name}</span>
                                    <span className="comment-time">{new Date(comment.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p className="comment-text">{comment.content}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default CommentSection;