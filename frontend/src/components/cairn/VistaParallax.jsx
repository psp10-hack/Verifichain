import { useRef } from 'react';

/** Subtle image drift on pointer move (Cairn-style depth). */
export default function VistaParallax({ src, alt, children, className = '' }) {
  const shell = useRef(null);
  const media = useRef(null);

  const onMove = (e) => {
    const box = shell.current;
    const layer = media.current;
    if (!box || !layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = box.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    layer.style.transform = `scale(1.06) translate(${nx * 8}px, ${ny * 10}px)`;
  };

  const onLeave = () => {
    if (media.current) media.current.style.transform = 'scale(1.04) translate(0, 0)';
  };

  return (
    <div
      ref={shell}
      className={`vc-vista vc-vista--live ${className}`.trim()}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div ref={media} className="vc-vista-media">
        <img src={src} alt={alt} width={800} height={600} loading="eager" />
      </div>
      {children}
    </div>
  );
}