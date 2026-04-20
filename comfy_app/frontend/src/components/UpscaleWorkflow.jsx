import React, { useState, useEffect } from 'react';
import ImagePreviewCard from './ImagePreviewCard';
import ImageCompareSlider from './ImageCompareSlider';
import { runUpscaleWorkflow } from '../lib/api';

export default function UpscaleWorkflow({ upscaleImage }) {
  const [inputImage, setInputImage] = useState(null);
  const [inputPreview, setInputPreview] = useState(null);
  
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [resultImage, setResultImage] = useState(null);

  // If a file was passed in from another tab, set it immediately
  useEffect(() => {
    if (upscaleImage && upscaleImage.file && upscaleImage.previewUrl) {
      setInputImage(upscaleImage.file);
      setInputPreview(upscaleImage.previewUrl);
    }
  }, [upscaleImage]);

  const handleInputSelect = (file) => {
    setInputImage(file);
    setInputPreview(URL.createObjectURL(file));
  };

  const handleUpscale = async () => {
    if (!inputImage) return;
    setStatus('loading');
    setErrorMsg('');
    try {
      const resp = await runUpscaleWorkflow(inputImage);
      setStatus('success');
      setResultImage(`http://127.0.0.1:8000${resp.upscaled}`);
    } catch (e) {
      console.error(e);
      setStatus('error');
      setErrorMsg(e.message);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const a = document.createElement('a');
    a.href = resultImage;
    a.download = 'upscaled_result.png';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="workflow-card">
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <ImagePreviewCard 
          title="Image to Upscale" 
          onFileSelect={handleInputSelect} 
          previewUrl={inputPreview} 
        />
        
        <button 
          className="btn" 
          onClick={handleUpscale} 
          disabled={!inputImage || status === 'loading'}
        >
          {status === 'loading' ? 'Upscaling Image...' : 'Upscale Image'}
        </button>

        <div style={{ textAlign: 'center' }}>
          {status === 'loading' && <div className="status-badge status-loading">Processing High-Res...</div>}
          {status === 'error' && <div className="status-badge status-error">{errorMsg}</div>}
          {status === 'success' && <div className="status-badge status-success">Upscale Complete</div>}
        </div>
      </div>

      {status === 'success' && resultImage && (
        <div style={{ marginTop: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
            <h3>Upscale Output Comparison</h3>
            <button className="btn" style={{width: 'auto', margin: 0, background: '#10b981'}} onClick={handleDownload}>
              ⬇ Download Final Image
            </button>
          </div>
          <ImageCompareSlider beforeImage={inputPreview} afterImage={resultImage} />
        </div>
      )}
    </div>
  );
}
