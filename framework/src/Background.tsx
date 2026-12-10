import { useEffect, useRef } from 'react';

type BackgroundProps = {
  isLight: boolean;
};

function Background({ isLight }: BackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function drawBackground() {
      if (!canvas) return;
      const context = canvas.getContext('2d');
      if (!context) return;

      const width = window.innerWidth;
      const rowHeight = 15;
      const patternHeight = Math.ceil(window.innerHeight / rowHeight) * rowHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * scale;
      canvas.height = patternHeight * 2 * scale;
      canvas.style.width = width + 'px';
      canvas.style.height = patternHeight * 2 + 'px';
      context.scale(scale, scale);
      context.font = '11px monospace';
      context.textBaseline = 'top';

      let colors = ['#34495c', '#7893a9', '#c4e6f4'];
      if (isLight) colors = ['#c8cdd1', '#929fa9', '#475e6d'];
      const columnWidth = context.measureText('0').width;

      for (let x = 0; x < width; x += columnWidth) {
        for (let y = 0; y < patternHeight; y += rowHeight) {
          let digit = '0';
          if (Math.random() < 0.5) digit = '1';
          const brightness = Math.random();
          let level = 0;
          if (brightness > 0.9) level = 2;
          else if (brightness > 0.55) level = 1;
          context.fillStyle = colors[level];
          context.fillText(digit, x, y);
          context.fillText(digit, x, y + patternHeight);
        }
      }
    }

    let resizeTimer: number;
    function handleResize() {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(drawBackground, 150);
    }

    drawBackground();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.clearTimeout(resizeTimer);
    };
  }, [isLight]);

  return (
    <div className="binary-background" aria-hidden="true">
      <canvas ref={canvasRef} className="binary-canvas" />
    </div>
  );
}

export default Background;
