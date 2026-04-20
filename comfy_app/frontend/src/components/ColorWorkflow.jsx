import React, { useState } from 'react';
import ImagePreviewCard from './ImagePreviewCard';
import ImageCompareSlider from './ImageCompareSlider';
import { runColorWorkflow, urlToFile } from '../lib/api';

export default function ColorWorkflow({ setUpscaleImage, setFaceSwapTargetImage }) {
  const [baseImage, setBaseImage] = useState(null);
  const [basePreview, setBasePreview] = useState(null);
  const [color, setColor] = useState('light blue');
  
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errorMsg, setErrorMsg] = useState('');
  const [resultImage, setResultImage] = useState(null);

  const handleBaseSelect = (file) => {
    setBaseImage(file);
    setBasePreview(URL.createObjectURL(file));
  };

  const handleGenerate = async () => {
    if (!baseImage || !color) return;
    setStatus('loading');
    setErrorMsg('');
    try {
      const resp = await runColorWorkflow(baseImage, color);
      setStatus('success');
      setResultImage(`http://127.0.0.1:8000${resp.generated}`);
    } catch (e) {
      console.error(e);
      setStatus('error');
      setErrorMsg(e.message);
    }
  };

  const handleSendToUpscale = async () => {
    if (!resultImage) return;
    try {
      // Fetch the generated output back as a file
      const file = await urlToFile(new URL(resultImage).pathname, 'generated.png', 'image/png');
      setUpscaleImage({ file, previewUrl: resultImage });
    } catch (e) {
      console.error("Failed to transfer image", e);
    }
  };

  const handleSendToFaceSwap = async () => {
    if (!resultImage) return;
    try {
      const file = await urlToFile(new URL(resultImage).pathname, 'generated.png', 'image/png');
      setFaceSwapTargetImage({ file, previewUrl: resultImage });
    } catch (e) {
      console.error("Failed to transfer image", e);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const a = document.createElement('a');
    a.href = resultImage;
    a.download = 'color_result.png';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="workflow-card">
      <div className="preview-grid">
        <ImagePreviewCard 
          title="Base Image" 
          onFileSelect={handleBaseSelect} 
          previewUrl={basePreview} 
        />
        
        <div>
          <div className="input-group">
            <label>Garment Color</label>
            <input 
              type="text" 
              value={color} 
              onChange={(e) => setColor(e.target.value)} 
              placeholder="e.g. crimson red" 
            />
          </div>
          
          <button 
            className="btn" 
            onClick={handleGenerate} 
            disabled={!baseImage || !color || status === 'loading'}
          >
            {status === 'loading' ? 'Generating...' : 'Generate Color Replacement'}
          </button>
          
          {status === 'loading' && <div className="status-badge status-loading">Processing with ComfyUI...</div>}
          {status === 'error' && <div className="status-badge status-error">{errorMsg}</div>}
          {status === 'success' && <div className="status-badge status-success">Completed Successfully</div>}
        </div>
      </div>
          
      {status === 'success' && resultImage && (
        <div style={{ marginTop: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
             <h3>Result Comparison</h3>
             <div style={{ display: 'flex', gap: '10px' }}>
                <button className="btn" style={{width: 'auto', margin: 0, background: '#10b981'}} onClick={handleDownload}>
                  ⬇ Download Final Image
                </button>
                <button className="btn" style={{width: 'auto', margin: 0, background: '#ec4899'}} onClick={handleSendToFaceSwap}>
                  Send to Face Correction ➔
                </button>
                <button className="btn" style={{width: 'auto', margin: 0, background: '#8b5cf6'}} onClick={handleSendToUpscale}>
                  Send to Upscale ➔
                </button>
             </div>
          </div>
          <ImageCompareSlider beforeImage={basePreview} afterImage={resultImage} />
        </div>
      )}
    </div>
  );
}
