import CairnAgentsLanding from '@/components/ui/cairn-agents-landing'

const photo = (id: string, w: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=72&w=${w}`

/** VerifiChain — digital certificates on the fog palette (see demo.tsx / demo-ember.tsx). */
export default function DemoVerifiChain() {
  return (
    <CairnAgentsLanding
      brand="VerifiChain"
      palette={{ accent: '#e4572e', agent: '#1d5f8a' }}
      announcement={{ label: 'Institutions register here — admin approval required', href: '#register' }}
      nav={[
        { label: 'Verify', href: '/verify' },
        { label: 'Product', href: '#product' },
        { label: 'Customers', href: '#customers' },
        { label: 'Register', href: '#register' },
      ]}
      login={{ label: 'Sign in', href: '/login' }}
      action={{ label: 'Register institution', href: '#register' }}
      title={'Credentials you can\nverify in one scan.'}
      subtitle="Issue tamper-evident certificates with SHA-256 integrity hashes, let students download branded PDFs, and give employers public verification by ID or QR — no account required."
      primaryAction={{ label: 'Verify a certificate', href: '/verify' }}
      liveCalls={null}
      scenarios={[
        {
          label: 'Graduation week',
          alert: 'Twelve departments need thousands of certificates issued before convocation.',
          reply: 'Each PDF embeds a unique ID and QR. Recipients get email access; auditors verify instantly on the public portal.',
          replyLink: { label: 'How issuance works', href: '#product' },
          voice: 'Is this certificate still valid for this candidate?',
        },
        {
          label: 'Employer check',
          alert: 'HR received a PDF and needs to know if it was altered after issue.',
          reply: 'The integrity hash matches — status VALID, institution approved, issuer on record. Download matches the ledger.',
          replyLink: { label: 'Try verify', href: '/verify' },
          voice: 'VALID — issued by National Institute of Technology Demo.',
        },
        {
          label: 'After hours',
          alert: 'A student lost their download link at midnight before an interview.',
          reply: 'They sign in with student email, search by certificate ID, and download the same PDF with logo and QR intact.',
          replyLink: { label: 'Student portal', href: '/login' },
          voice: 'Found it — VC-DEMO-VALID-001, ready to download.',
        },
      ]}
      logos={[
        { name: 'NIT Demo', style: 'serif', color: '#1d5f8a' },
        { name: 'Global Skills', style: 'round', color: '#0f7c6e' },
        { name: 'VerifiChain', style: 'heavy', color: '#151515' },
        { name: 'Polytech', style: 'mono', color: '#5b3a8c' },
        { name: 'Skills+', style: 'badge', color: '#e4572e' },
        { name: 'EduTrust', style: 'script', color: '#2f5d3a' },
      ]}
      logosLabel="Trusted by approved institutions on the platform"
      images={{
        hero: photo('1500534314209-a25ddb2bd429', 2400),
        canvas: photo('1469474968028-56623f02e42e', 2000),
        call: photo('1506905925346-21bda4d32df4', 2200),
        cta: photo('1519681393784-d120267933ba', 2400),
      }}
      canvas={{
        kicker: 'Issuer workflow',
        heading: 'Built for regulated\nissuance',
        title: 'Issuer Canvas',
        text: 'Walk through how an approved institution configures branding, issues credentials, and ships verifiable PDFs.',
        steps: [
          {
            title: 'Create template',
            panel: 'create',
            text: 'Pick course or event, upload your college logo, choose fonts, and preview the live certificate before issue.',
          },
          {
            title: 'Define policies',
            panel: 'policies',
            text: 'Set who may issue, when admin must approve new issuers, and how revocations are recorded in the audit log.',
          },
          {
            title: 'Simulate verification',
            panel: 'simulate',
            text: 'Stress-test VALID, REVOKED, and EXPIRED outcomes before recipients and employers see them in the wild.',
          },
          {
            title: 'Deploy & verify',
            panel: 'deploy',
            text: 'Issue to student inboxes, embed QR on PDFs, and expose the public verify API for HR and regulators.',
          },
        ],
        policies: [
          { id: 'dual', title: 'Dual approval for issuers', text: 'Institution and issuer must both be approved before login.', on: true },
          { id: 'hash', title: 'SHA-256 integrity on every field', text: 'Tampering breaks verification immediately.', on: true },
          { id: 'audit', title: 'Log every verification request', text: 'Filter audit logs by action and certificate ID.', on: true },
          { id: 'public', title: 'Public verify without login', text: 'ID entry, QR scan, or PDF upload on Verify page.', on: true },
        ],
        personas: ['Employer', 'Student', 'Auditor', 'Issuer', 'Registrar'],
        intents: [
          'Verify by ID',
          'Upload PDF',
          'Download credential',
          'Revoke certificate',
          'Register institution',
          'Approve issuer',
          'Search student certs',
          'Export audit log',
        ],
        channels: [
          { id: 'web', label: 'Web verify', detail: '/verify', icon: 'globe', on: true },
          { id: 'pdf', label: 'PDF QR', detail: 'Embedded on download', icon: 'mail', on: true },
          { id: 'api', label: 'REST API', detail: '/api/verify/:id', icon: 'chat', on: true },
          { id: 'postman', label: 'Postman', detail: 'docs/postman', icon: 'phone', on: false },
        ],
        samples: [
          { name: 'certificate-template.pdf', size: 312000 },
          { name: 'institution-logo.png', size: 84000 },
          { name: 'audit-export.json', size: 52000 },
        ],
      }}
      call={{
        kicker: 'Listen in',
        title: 'Verify without\nthe guesswork.',
        text: 'An employer checks a credential end to end: hash match, institution status, and issuer trail.',
        data: {
          caller: 'HR — Priya N.',
          topic: 'Verification · public portal',
          memory: ['Certificate VC-DEMO-VALID-001', 'Candidate: Priya Sharma'],
          outcome: 'VALID in 0:34 · integrity match · PDF unchanged',
          lines: [
            {
              who: 'caller',
              mood: -0.2,
              text: 'We have a PDF for a campus hire — can you confirm it is real?',
            },
            {
              who: 'agent',
              mood: 0.1,
              memory: 'SHA-256 integrity hash matches issued record',
              text: 'Checking VerifiChain now. The certificate ID decodes, the hash matches, and the institution is approved.',
            },
            { who: 'caller', mood: 0.2, text: 'What if someone edited the PDF after issue?' },
            {
              who: 'agent',
              mood: 0.65,
              memory: 'Status: active · Issuer: Dr. Ananya Issuer',
              text: 'The upload would fail integrity — this file is unchanged. Status is active. You are clear to proceed.',
            },
            { who: 'caller', mood: 0.9, text: 'That is exactly what I needed. Thank you.' },
          ],
        },
      }}
      stats={{
        kicker: 'On the ledger',
        title: 'Numbers that matter.',
        items: [
          { value: 100, suffix: '%', label: 'Integrity-checked active credentials' },
          { value: 0, from: 11, clock: true, label: 'Hold time on public verify', note: 'Instant ID lookup' },
          { value: 3, label: 'Segregated account collections', note: 'admin · issuer · student' },
          { value: 24, suffix: '/7', label: 'Public verification uptime' },
        ],
      }}
      quotes={{
        kicker: 'From campuses',
        items: [
          {
            quote: 'Our convocation PDFs finally look like our brand — logo, fonts, and a QR that HR actually uses.',
            name: 'Dr. Ananya Issuer',
            role: 'Registrar',
            company: 'National Institute of Technology Demo',
            avatar: photo('1494790108377-be9c29b29330', 200),
          },
          {
            quote: 'Students stopped emailing us for reprints. They search by certificate ID and download the same file every time.',
            name: 'Rahul Mehta',
            role: 'Program Director',
            company: 'Global Skills Academy',
            avatar: photo('1500648767791-00dcc994a43e', 200),
          },
        ],
      }}
      cta={{
        kicker: 'Get started',
        title: 'Register your\ninstitution.',
        text: 'Sign up on this page, submit for administrator approval, then sign in as an issuer to issue credentials.',
        action: 'Register now',
        assurances: ['Admin-approved issuers', 'Audit log on every action', 'Public verify API'],
      }}
      footer={{
        tagline: 'Centralized digital certificate issuance and verification.',
        columns: [
          {
            title: 'Product',
            links: [
              { label: 'Verify', href: '/verify' },
              { label: 'Demo lab', href: '/demo' },
              { label: 'Issuer sign in', href: '/login' },
            ],
          },
          {
            title: 'Account',
            links: [
              { label: 'Student sign up', href: '/register' },
              { label: 'Institution status', href: '/institution-status' },
              { label: 'Reference landing (Cairn)', href: '#cairn-agents-landing' },
            ],
          },
        ],
        note: 'FSD academic project · MongoDB verifichain',
      }}
    />
  )
}