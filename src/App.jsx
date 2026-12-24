import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Home          from './pages/Home.jsx'
import OmniVueBridge from './pages/OmniVueBridge.jsx'
// ── 新增產品時，在這裡加 import ──────────────────────

// 換頁時回到頁首（站內連結、Navbar 切換鈕、首頁產品卡）
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }) }, [pathname])
  return null
}

export default function App() {
  return (
    <>
    <ScrollToTop />
    <Routes>
      <Route path="/"                element={<Home />} />
      <Route path="/omni-vue-bridge" element={<OmniVueBridge />} />
      {/* 舊 LOG 手冊頁已撤下，舊連結回首頁 */}
      <Route path="/omni-log-engine" element={<Navigate to="/" replace />} />
      {/* ── 新增產品時，在這裡加 Route ──────────────── */}
    </Routes>
    </>
  )
}
