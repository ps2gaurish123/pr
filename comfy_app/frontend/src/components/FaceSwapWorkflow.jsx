import React, { useState, useEffect } from 'react';
import ImagePreviewCard from './ImagePreviewCard';
import ImageCompareSlider from './ImageCompareSlider';
import { runFaceSwapWorkflow, urlToFile } from '../lib/api';

export default function FaceSwapWorkflow({ faceSwapTargetImage, setUpscaleImage }) {
  const [sourceFaceImage, setSourceFaceImage] = useState(null);
  const [sourcePreview, setSourcePreview] = useState(null);
  const [targetBodyImage, setTargetBodyImage] = useState(null);
  const [targetPreview, setTargetPreview] = useState(null);
  
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [resultImage, setResultImage] = useState(null);

  useEffect(() => {
    if (faceSwapTargetImage && faceSwapTargetImage.file && faceSwapTargetImage.previewUrl) {
      setTargetBodyImage(faceSwapTargetImage.file);
      setTargetPreview(faceSwapTargetImage.previewUrl);
    }
  }, [faceSwapTargetImage]);

  const handleSourceSelect = (file) => {
    setSourceFaceImage(file);
    setSourcePreview(URL.createObjectURL(file));
  };

  const handleTargetSelect = (file) => {
    setTargetBodyImage(file);
    setTargetPreview(URL.createObjectURL(file));
  };

  const handleGenerate = async () => {
    if (!sourceFaceImage || !targetBodyImage) return;
    setStatus('loading');
    setErrorMsg('');
    try {
      const resp = await runFaceSwapWorkflow(sourceFaceImage, targetBodyImage);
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
      const file = await urlToFile(new URL(resultImage).pathname, 'generated.png', 'image/png');
      setUpscaleImage({ file, previewUrl: resultImage });
    } catch (e) {
      console.error("Failed to transfer image", e);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const a = document.createElement('a');
    a.href = resultImage;
    a.download = 'faceswap_result.png';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="workflow-card">
      <div className="preview-grid">
        <ImagePreviewCard 
          title="Reference Face (Source)" 
          onFileSelect={handleSourceSelect} 
          previewUrl={sourcePreview} 
        />
        <ImagePreviewCard 
          title="Target Body Image" 
          onFileSelect={handleTargetSelect} 
          previewUrl={targetPreview} 
        />
      </div>
      
      <button 
        className="btn" 
        onClick={handleGenerate} 
        disabled={!sourceFaceImage || !targetBodyImage || status === 'loading'}
      >
        {status === 'loading' ? 'Swapping Face...' : 'Generate Face Swap'}
      </button>

      <div style={{ textAlign: 'center' }}>
        {status === 'loading' && <div className="status-badge status-loading">Processing...</div>}
        {status === 'error' && <div className="status-badge status-error">{errorMsg}</div>}
        {status === 'success' && <div className="status-badge status-success">Swap Complete</div>}
      </div>

      {status === 'success' && resultImage && (
        <div style={{ marginTop: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
             <h3>Face Swap Result</h3>
             <div style={{ display: 'flex', gap: '10px' }}>
                <button className="btn" style={{width: 'auto', margin: 0, background: '#10b981'}} onClick={handleDownload}>
                  ⬇ Download Final Image
                </button>
                <button className="btn" style={{width: 'auto', margin: 0, background: '#8b5cf6'}} onClick={handleSendToUpscale}>
                  Send to Upscale ➔
                </button>
             </div>
          </div>
          <ImageCompareSlider beforeImage={targetPreview} afterImage={resultImage} />
        </div>
      )}
    </div>
  );
}
