import React, { useRef, useEffect } from 'react';
import '../ThreeDBackground.css';

const ThreeDBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationId;

    canvas.width = width;
    canvas.height = height;

    // Responsive resize
    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', handleResize);

    // 3D points
    const points = Array.from({ length: 60 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: Math.random() * width,
      dx: (Math.random() - 0.5) * 0.7,
      dy: (Math.random() - 0.5) * 0.7,
      dz: (Math.random() - 0.5) * 0.7,
    }));

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < points.length; i++) {
        let p = points[i];
        // Perspective projection
        let scale = 300 / (p.z + 300);
        let px = width / 2 + (p.x - width / 2) * scale;
        let py = height / 2 + (p.y - height / 2) * scale;
        ctx.beginPath();
        ctx.arc(px, py, 4 * scale, 0, 2 * Math.PI);
        // Alternate ZRA blue and yellow for points
        ctx.fillStyle = i % 2 === 0
          ? `rgba(13,110,253,${0.7 + 0.3 * scale})` // ZRA blue - more bold
          : `rgba(255,230,0,${0.6 + 0.4 * scale})`; // ZRA yellow - more bold
        ctx.shadowColor = i % 2 === 0 ? '#0d6efd' : '#ffe600';
        ctx.shadowBlur = 15 * scale;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      // Draw lines between close points
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          let p1 = points[i], p2 = points[j];
          let dx = p1.x - p2.x, dy = p1.y - p2.y, dz = p1.z - p2.z;
          let dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < 180) {
            let scale1 = 300 / (p1.z + 300);
            let scale2 = 300 / (p2.z + 300);
            let px1 = width / 2 + (p1.x - width / 2) * scale1;
            let py1 = height / 2 + (p1.y - height / 2) * scale1;
            let px2 = width / 2 + (p2.x - width / 2) * scale2;
            let py2 = height / 2 + (p2.y - height / 2) * scale2;
            ctx.beginPath();
            ctx.moveTo(px1, py1);
            ctx.lineTo(px2, py2);
            // Alternate ZRA blue and yellow for lines
            ctx.strokeStyle = (i + j) % 2 === 0
              ? `rgba(13,110,253,0.25)` // ZRA blue - more bold
              : `rgba(255,230,0,0.2)`; // ZRA yellow - more bold
            ctx.lineWidth = 1.5 * Math.min(scale1, scale2);
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      for (let p of points) {
        p.x += p.dx;
        p.y += p.dy;
        p.z += p.dz;
        if (p.x < 0 || p.x > width) p.dx *= -1;
        if (p.y < 0 || p.y > height) p.dy *= -1;
        if (p.z < 0 || p.z > width) p.dz *= -1;
      }
      draw();
      animationId = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="bg-3d-motion">
      <canvas ref={canvasRef} className="bg-3d-canvas"></canvas>
      <div className="zra-3d-logo">ZRA</div>
      <div className="zra-subtitle">ZANZIBAR REVENUE AUTHORITY</div>
    </div>
  );
};

export default ThreeDBackground;
