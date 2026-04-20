import React, { useState } from 'react';
import ImagePreviewCard from './ImagePreviewCard';
import ImageCompareSlider from './ImageCompareSlider';
import { runGarmentWorkflow, urlToFile } from '../lib/api';

export default function GarmentWorkflow({ setUpscaleImage, setFaceSwapTargetImage }) {
  const [baseImage, setBaseImage] = useState(null);
  const [basePreview, setBasePreview] = useState(null);
  const [garmentImage, setGarmentImage] = useState(null);
  const [garmentPreview, setGarmentPreview] = useState(null);
  const [description, setDescription] = useState('');
  
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [resultImage, setResultImage] = useState(null);

  const handleBaseSelect = (file) => {
    setBaseImage(file);
    setBasePreview(URL.createObjectURL(file));
  };

  const handleGarmentSelect = (file) => {
    setGarmentImage(file);
    setGarmentPreview(URL.createObjectURL(file));
  };

  const handleGenerate = async () => {
    if (!baseImage || !garmentImage) return;
    setStatus('loading');
    setErrorMsg('');
    try {
      const resp = await runGarmentWorkflow(baseImage, garmentImage, description);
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
    a.download = 'garment_result.png';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="workflow-card">
      <div className="preview-grid">
        <ImagePreviewCard 
          title="Base Person Image" 
          onFileSelect={handleBaseSelect} 
          previewUrl={basePreview} 
        />
        <ImagePreviewCard 
          title="Garment Image" 
          onFileSelect={handleGarmentSelect} 
          previewUrl={garmentPreview} 
        />
      </div>

      <div className="input-group" style={{ marginTop: '1.5rem' }}>
        <label>Garment Description / Prompt Guidance (Optional)</label>
        <textarea 
          value={description} 
          onChange={(e) => setDescription(e.target.value)} 
          placeholder="e.g. Ensure it looks like a tight fit leather jacket, retain the zippers and metallic buttons..." 
          rows={3}
          style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #334155', background: '#1e293b', color: '#f8fafc', fontSize: '1rem', resize: 'vertical' }}
        />
      </div>
      
      <button 
        className="btn" 
        onClick={handleGenerate} 
        disabled={!baseImage || !garmentImage || status === 'loading'}
      >
        {status === 'loading' ? 'Generating Transfer...' : 'Generate Garment Transfer'}
      </button>

      <div style={{ textAlign: 'center' }}>
        {status === 'loading' && <div className="status-badge status-loading">Processing...</div>}
        {status === 'error' && <div className="status-badge status-error">{errorMsg}</div>}
        {status === 'success' && <div className="status-badge status-success">Transfer Complete</div>}
      </div>

      {status === 'success' && resultImage && (
        <div style={{ marginTop: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
             <h3>Transfer Result Comparison</h3>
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
