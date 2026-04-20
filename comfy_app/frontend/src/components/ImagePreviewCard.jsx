import React, { useRef } from 'react';

export default function ImagePreviewCard({ title, onFileSelect, previewUrl }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="preview-card-container">
      <div 
        className="dropzone" 
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        style={{ position: previewUrl ? 'absolute' : 'relative', top: previewUrl ? '-9999px' : 'auto' }}
      >
        <p>Drop {title} Here or Click to Upload</p>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          style={{ display: 'none' }} 
        />
      </div>

      {previewUrl && (
        <div className="preview-card" onClick={() => fileInputRef.current?.click()} style={{ cursor: 'pointer' }}>
           <img src={previewUrl} alt={title} />
           <div style={{ position: 'absolute', bottom: '10px', left: '10px', background: 'rgba(0,0,0,0.5)', padding: '5px 10px', borderRadius: '5px' }}>
             {title} (Click to change)
           </div>
        </div>
      )}
    </div>
  );
}
