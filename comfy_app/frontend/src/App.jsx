import React, { useState } from 'react';
import ColorWorkflow from './components/ColorWorkflow';
import GarmentWorkflow from './components/GarmentWorkflow';
import UpscaleWorkflow from './components/UpscaleWorkflow';
import FaceSwapWorkflow from './components/FaceSwapWorkflow';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('color');
  const [upscaleImage, setUpscaleImage] = useState(null);
  const [faceSwapTargetImage, setFaceSwapTargetImage] = useState(null);

  // Helper to change tab automatically when sending to upscale
  const handleSetUpscaleImage = (imgData) => {
    setUpscaleImage(imgData);
    setActiveTab('upscale');
  };

  const handleSetFaceSwapTargetImage = (imgData) => {
    setFaceSwapTargetImage(imgData);
    setActiveTab('faceswap');
  };

  return (
    <div className="app-container">
      <header className="header" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>Gaurish Pangam</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '0.5rem' }}>8975132599</p>
        <p style={{ color: 'var(--text-muted)', fontWeight: '500' }}>AI-Powered Garment Editing & Upscaling</p>
      </header>

      <div className="tabs">
        <button 
          className={`tab-btn ${activeTab === 'color' ? 'active' : ''}`}
          onClick={() => setActiveTab('color')}
        >
          1. Color Replacement
        </button>
        <button 
          className={`tab-btn ${activeTab === 'garment' ? 'active' : ''}`}
          onClick={() => setActiveTab('garment')}
        >
          2. Garment Transfer
        </button>
        <button 
          className={`tab-btn ${activeTab === 'faceswap' ? 'active' : ''}`}
          onClick={() => setActiveTab('faceswap')}
        >
          3. Face Correction
        </button>
        <button 
          className={`tab-btn ${activeTab === 'upscale' ? 'active' : ''}`}
          onClick={() => setActiveTab('upscale')}
        >
          4. Upscaling
        </button>
      </div>

      <main>
        {activeTab === 'color' && <ColorWorkflow setUpscaleImage={handleSetUpscaleImage} setFaceSwapTargetImage={handleSetFaceSwapTargetImage} />}
        {activeTab === 'garment' && <GarmentWorkflow setUpscaleImage={handleSetUpscaleImage} setFaceSwapTargetImage={handleSetFaceSwapTargetImage} />}
        {activeTab === 'faceswap' && <FaceSwapWorkflow faceSwapTargetImage={faceSwapTargetImage} setUpscaleImage={handleSetUpscaleImage} />}
        {activeTab === 'upscale' && <UpscaleWorkflow upscaleImage={upscaleImage} />}
      </main>
    </div>
  );
}

export default App;
