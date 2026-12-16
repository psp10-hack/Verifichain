import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Demo from '../components/cairn-agents-landing/demo';
import DemoEmber from '../components/cairn-agents-landing/demo-ember';

/** Full Cairn reference demos (upstream Kedhar component) — not the main product UI. */
export default function ReferenceCairn() {
  const [variant, setVariant] = useState('default');

  useEffect(() => {
    const sync = () => {
      const h = window.location.hash;
      if (h.includes('ember')) setVariant('ember');
      else if (h.includes('cairn')) setVariant('default');
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  return (
    <>
      <p
        style={{
          position: 'fixed',
          top: 8,
          right: 8,
          zIndex: 9999,
          margin: 0,
          fontSize: 12,
          background: '#fff',
          padding: '6px 10px',
          borderRadius: 8,
          border: '1px solid #ddd',
        }}
      >
        <Link to="/">← VerifiChain home</Link>
        {' · '}
        <a href="#cairn-agents-landing">Fog</a>
        {' · '}
        <a href="#cairn-agents-landing/ember">Ember</a>
      </p>
      {variant === 'ember' ? <DemoEmber /> : <Demo />}
    </>
  );
}