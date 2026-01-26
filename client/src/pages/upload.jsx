import React, { useState, useCallback } from "react";  
import { createPortal } from "react-dom";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Check, X } from "lucide-react"; 
import "./Upload.css"; 

export default function UploadModal({ open, onClose, onComplete, title }) {

  const [stage, setStage] = useState("initial"); // initial, selected, uploading, success
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  
  // DRAG & DROP HANDLER
  const onDrop = useCallback((acceptedFiles) => {
    if (!acceptedFiles.length) return;
    setFile(acceptedFiles[0]); 
    setProgress(0); 
    setStage("selected"); 
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: { 'image/*': [] } // Accept images only
  });

  // UPLOAD LOGIC
  const startFileUpload = useCallback(() => {
    if (!file) return;

    // --- 1. FETCH CLOUD NAME FROM .ENV ---
    const cloudName = import.meta.env.VITE_CLOUDINARY_PUBLIC_ID; 
    
    // Safety Check: If .env is missing or empty
    if (!cloudName) {
        alert("Error: Cloud Name not found. Please check your .env file.");
        return;
    }

    setStage("uploading"); 

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "cloudsave"); // Must match your Cloudinary Settings
    if(title) formData.append("public_id", title);

    const xhr = new XMLHttpRequest();
    
    // --- 2. USE THE CLOUD NAME IN THE URL ---
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/upload`);

    // Track Progress
    xhr.upload.onprogress = (event) => { 
      if (event.lengthComputable) {
        const pct = Math.round((event.loaded * 100) / event.total);
        setProgress(pct);
      }
    };

    // Handle Success or Failure
    xhr.onload = () => {
      if (xhr.status === 200) {
        const responseData = JSON.parse(xhr.response);
        setProgress(100); 
        setStage("success");
        // Wait 1 second then close and pass data back
        setTimeout(() => {
            onComplete(responseData); 
        }, 1000);
      } else {
        console.error("Upload failed:", xhr.responseText);
        alert("Upload failed. Check console for details.");
        setStage("selected"); 
        setProgress(0); 
      }
    };

    xhr.send(formData);
  }, [file, title, onComplete]); 

  // HELPER: Format file size
  const humanSize = (bytes) => {
    if (!bytes) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  if (!open) return null;

  return createPortal(
    <div className="modal-backdrop">
      <div className="modal">
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">Upload Image</h2>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="modal-body">
          {/* STAGE 1: DROPZONE */}
          {stage === "initial" && (
            <div className={`dropzone ${isDragActive ? "active" : ""}`} {...getRootProps()}>
              <input {...getInputProps()} />
              <UploadCloud size={48} color="#6366f1" />
              <p className="dropzone-text">
                Drag image here or <span className="dropzone-browse">Browse</span>
              </p>
            </div>
          )}

          {/* STAGE 2: PREVIEW & UPLOAD */}
          {(stage === "selected" || stage === "uploading") && file && (
            <div className="uploading">
              <div className="file-meta">
                <p className="file-name">{file.name}</p>
                <p className="file-size">{humanSize(file.size)}</p>
              </div>

              <div className="progress-wrapper">
                <div className="progress-bar" style={{ width: `${progress}%` }} />
              </div>

              <button
                className="button-primary"
                onClick={startFileUpload}
                disabled={stage === "uploading"}
              >
                {stage === "uploading" ? `Uploading ${progress}%` : "Upload Now"}
              </button>
            </div>
          )}

          {/* STAGE 3: SUCCESS */}
          {stage === "success" && (
            <div className="success">
              <div className="success-icon"><Check /></div>
              <h3 style={{margin:0}}>Success!</h3>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}