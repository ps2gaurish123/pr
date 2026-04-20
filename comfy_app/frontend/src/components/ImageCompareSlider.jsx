import React, { useState, useRef, useEffect } from 'react';

export default function ImageCompareSlider({ beforeImage, afterImage }) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef(null);

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percentage = (x / rect.width) * 100;
    setPosition(percentage);
  };

  const handleMouseMove = (e) => {
    handleMove(e.clientX);
  };

  const handleTouchMove = (e) => {
    handleMove(e.touches[0].clientX);
  };

  if (!beforeImage || !afterImage) return null;

  return (
    <div 
      className="compare-container" 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
    >
      <img src={beforeImage} className="compare-img" alt="Before" />
      
      <div 
        className="compare-clip" 
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        <img src={afterImage} className="compare-img" alt="After" />
      </div>

      <div 
        className="compare-slider" 
        style={{ left: `${position}%` }}
      />
    </div>
  );
}
