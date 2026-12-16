import { useEffect, useMemo, useState } from 'react'
import Demo from './demo'
import DemoEmber from './demo-ember'
import DemoVerifiChain from './demo-verifichain'
import InstitutionRegisterForm from '../InstitutionRegisterForm'

type Variant = 'verifichain' | 'default' | 'ember'

function resolveVariant(): Variant {
  const hash = window.location.hash.replace(/^#/, '')
  if (hash === 'cairn-agents-landing/ember' || hash.startsWith('cairn-agents-landing/ember')) {
    return 'ember'
  }
  if (hash === 'cairn-agents-landing' || hash.startsWith('cairn-agents-landing')) {
    return 'default'
  }
  return 'verifichain'
}

function syncDarkFromUrl() {
  const dark =
    window.location.search.includes('dark') ||
    window.location.hash.includes('dark')
  document.documentElement.classList.toggle('dark', dark)
}

/**
 * README routing:
 *   #cairn-agents-landing         → demo.tsx (default Cairn)
 *   #cairn-agents-landing/ember   → demo-ember.tsx
 *   (no hash)                     → demo-verifichain.tsx + #register form
 *   ?dark#cairn-agents-landing    → dark scheme
 */
export default function CairnLandingRouter() {
  const [variant, setVariant] = useState<Variant>(() => resolveVariant())

  useEffect(() => {
    const onHash = () => setVariant(resolveVariant())
    syncDarkFromUrl()
    window.addEventListener('hashchange', onHash)
    window.addEventListener('popstate', onHash)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('popstate', onHash)
    }
  }, [])

  useEffect(() => {
    syncDarkFromUrl()
  }, [variant])

  const page = useMemo(() => {
    if (variant === 'ember') return <DemoEmber />
    if (variant === 'default') return <Demo />
    return <DemoVerifiChain />
  }, [variant])

  return (
    <>
      {page}
      {variant === 'verifichain' && (
        <section
          id="register"
          data-sec="register"
          style={{
            maxWidth: 960,
            margin: '0 auto',
            padding: 'clamp(48px, 8vw, 96px) 24px 120px',
          }}
        >
          <InstitutionRegisterForm />
        </section>
      )}
    </>
  )
}