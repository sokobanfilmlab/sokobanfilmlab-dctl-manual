import { useNavigate, useLocation } from 'react-router-dom'

// ── 新增產品時，在這裡加一筆 ─────────────────────────
const PRODUCTS = [
  { path: '/omni-vue-bridge', label: 'OMNI VUE BRIDGE', color: '#5B9CF5' },
]

export default function Navbar({ manualLabel }) {
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'

  return (
    <header className="hfc-nav" style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.96)', backdropFilter: 'blur(10px)',
      borderBottom: '1px solid #1e1e1e',
      padding: '0 28px', height: 60,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    }}>
      <style>{`
        .hfc-nav-switch { display:flex; align-items:center; gap:8px; flex-wrap:nowrap; }
        .hfc-nav-switch button { white-space:nowrap; }
        @media (max-width:640px) {
          .hfc-nav { padding:0 14px !important; }
          .hfc-nav-text { display:none !important; }
          .hfc-nav-switch { gap:6px; }
          .hfc-nav-switch button { font-size:10px !important; padding:3px 9px !important; }
        }
      `}</style>

      {/* Logo：手機版（640px 以下）只留圖示，點圖示回首頁 */}
      <div
        onClick={() => navigate('/')}
        style={{ display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer', flexShrink: 0 }}
      >
        <img src="/brand-mark.png" alt="HAE FILM CUBE" width={40} height={40}
          style={{ display: 'block', width: 40, height: 40 }} />
        <div className="hfc-nav-text">
          <div style={{
            fontFamily: "'Rubik', sans-serif",
            fontSize: 15, fontWeight: 700, color: '#FFFFFF',
            textTransform: 'uppercase', letterSpacing: '0.08em',
          }}>HAE FILM CUBE</div>
          <div style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 10, color: '#DEDEDE', letterSpacing: '0.1em',
          }}>
            {isHome ? 'User Manuals' : manualLabel || 'User Manual'}
          </div>
        </div>
      </div>

      {/* Product switcher — shown on manual pages */}
      {!isHome && (
        <div className="hfc-nav-switch">
          {PRODUCTS.map(p => (
            <button
              key={p.path}
              onClick={() => navigate(p.path)}
              style={{
                fontFamily: "'DM Mono', monospace", fontSize: 11,
                color: location.pathname === p.path ? p.color : '#666',
                border: `1px solid ${location.pathname === p.path ? p.color + '55' : '#2a2a2a'}`,
                background: location.pathname === p.path ? p.color + '11' : 'transparent',
                padding: '3px 12px', borderRadius: 20,
                letterSpacing: '0.06em', cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* Manual tag — shown on home */}
      {isHome && (
        <span style={{
          fontFamily: "'DM Mono', monospace", fontSize: 11, color: '#F5A623',
          border: '1px solid #3a2e18', background: '#1a1200',
          padding: '3px 12px', borderRadius: 20, letterSpacing: '0.06em', whiteSpace: 'nowrap',
        }}>User Manuals</span>
      )}
    </header>
  )
}
