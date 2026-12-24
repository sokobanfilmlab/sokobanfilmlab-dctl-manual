import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'node:fs'

// 每一頁各自輸出一份 HTML，讓搜尋引擎與 LINE／FB 預覽讀到該頁自己的標題、描述與圖片
const SITE = 'https://haefilmcube.pages.dev'
const PAGES = [
  {
    "path": "/",
    "title": "HAE FILM CUBE｜DaVinci Resolve DCTL 調光工具手冊",
    "description": "HAE FILM CUBE 調光工具手冊站。DaVinci Resolve DCTL 調光工具的安裝、參數說明與工作流程，目前收錄 OMNI VUE BRIDGE。",
    "image": "/og-image.png",
    "alt": "OMNI VUE BRIDGE：sRGB／Rec.709 素材套用前後對比"
  },
  {
    "path": "/omni-vue-bridge",
    "title": "OMNI VUE BRIDGE 使用手冊｜DaVinci Resolve DCTL",
    "description": "OMNI VUE BRIDGE 使用手冊。專為 sRGB／Rec.709 素材設計的 DaVinci Resolve DCTL，涵蓋安裝、參數說明與工作流程。",
    "image": "/og-bridge.png",
    "alt": "OMNI VUE BRIDGE：sRGB／Rec.709 素材套用前後對比"
  }
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function pageMeta() {
  return {
    name: 'page-meta',
    closeBundle() {
      const base = readFileSync('dist/index.html', 'utf8')
      for (const p of PAGES) {
        const url = SITE + p.path
        const set = (html, re, value) => {
          if (!re.test(html)) throw new Error(`meta not found: ${re}`)
          return html.replace(re, (_, a, b) => a + esc(value) + b)
        }
        let h = base
        h = set(h, /(<title>)[^<]*(<\/title>)/, p.title)
        h = set(h, /(<meta name="description" content=")[^"]*(")/, p.description)
        h = set(h, /(<meta property="og:title" content=")[^"]*(")/, p.title)
        h = set(h, /(<meta property="og:description" content=")[^"]*(")/, p.description)
        h = set(h, /(<meta property="og:image" content=")[^"]*(")/, SITE + p.image)
        h = set(h, /(<meta name="twitter:image" content=")[^"]*(")/, SITE + p.image)
        h = set(h, /(<meta property="og:image:alt" content=")[^"]*(")/, p.alt)
        h = h.replace('</head>', `  <meta property="og:url" content="${url}" />\n    <link rel="canonical" href="${url}" />\n  </head>`)
        writeFileSync(p.path === '/' ? 'dist/index.html' : `dist${p.path}.html`, h)
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), pageMeta()],
})
