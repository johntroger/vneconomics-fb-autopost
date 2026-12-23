import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** `catalog.json?section=posts` chỉ đóng gói phần `posts`, để trang bài viết không phải tải từ điển, khóa học. */
function catalogSections(): Plugin {
  const SUFFIX = /\.json\?section=(\w+)$/;
  return {
    name: 'vne-catalog-sections',
    enforce: 'pre',
    resolveId(source, importer) {
      const m = SUFFIX.exec(source);
      if (!m || !importer) return null;
      // Tiền tố \0 và đuôi .js để plugin JSON có sẵn của Vite không xử lý lần nữa
      return `\0section:${m[1]}:${path.resolve(path.dirname(importer), source.split('?')[0])}.js`;
    },
    load(id) {
      const m = /^\0section:(\w+):(.+)\.js$/.exec(id);
      if (!m) return null;
      this.addWatchFile(m[2]);
      const section = JSON.parse(fs.readFileSync(m[2], 'utf8'))[m[1]];
      if (section === undefined) this.error(`${m[2]} không có phần "${m[1]}"`);
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(section))});`;
    },
  };
}

/**
 * Bộ đăng Facebook (api/wp_sync.php, chạy trên tên miền riêng) tìm tên tệp vne-catalog-vi-*.js trong
 * HTML trang chủ rồi đọc `i=JSON.parse('...')` để lấy bài mới. Giữ tệp đó và nhắc tên nó trong một
 * dòng ghi chú HTML, nên trình duyệt của khách không tải.
 */
function legacyPostFeed(): Plugin {
  let fileName = '';
  return {
    name: 'vne-legacy-post-feed',
    apply: 'build',
    generateBundle() {
      const posts = JSON.parse(fs.readFileSync(path.resolve('src/data/catalog.json'), 'utf8')).posts;
      const json = JSON.stringify(posts).replace(/'/g, '\\u0027').replace(/\\/g, '\\\\');
      const source = `const i=JSON.parse('${json}');export{i};\n`;
      const hash = createHash('sha256').update(source).digest('hex').slice(0, 8);
      fileName = `assets/vne-catalog-vi-${hash}.js`;
      this.emitFile({ type: 'asset', fileName, source });
    },
    writeBundle(options) {
      const html = path.join(options.dir || 'dist', 'index.html');
      const page = fs.readFileSync(html, 'utf8');
      fs.writeFileSync(html, page.replace('</head>', `  <!-- posts-feed: /${fileName} -->\n  </head>`));
    },
  };
}

export default defineConfig({
  plugins: [catalogSections(), legacyPostFeed(), react()],
  server: {
    port: 3000,
    open: false,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        // JSON dùng chung với máy chủ (api/core/*.json) là mã nguồn, để Vite tự phục vụ
        bypass: (req) => (/^\/api\/core\/\w+\.json/.test(req.url || '') ? req.url : undefined),
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Hàm nhỏ dùng chung của Vite phải nằm ở gói luôn có, nếu không nó kéo cả vendor-web3 vào mọi trang
          if (id.includes('vite/preload-helper') || id.includes('commonjsHelpers')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules')) {
            if (id.includes('react-router') || id.includes('react-dom') || id.includes('/react/')) {
              return 'vendor-react';
            }
            if (id.includes('viem') || id.includes('@noble') || id.includes('abitype')) {
              return 'vendor-web3';
            }
            if (id.includes('firebase')) {
              return 'vendor-firebase';
            }
            if (id.includes('dompurify')) {
              return 'vendor-dompurify';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-ui';
            }
          }
          const section = /^\0section:(\w+):.*catalog\.json\.js$/.exec(id);
          if (section && section[1] !== 'stats') {
            return `vne-catalog-${section[1]}`;
          }
          if (id.includes('src/data/catalog.en.json')) {
            return 'vne-catalog-en';
          }
          if (id.includes('src/data/catalog.zh.json')) {
            return 'vne-catalog-zh';
          }
          if (id.includes('src/data/skills.zh.json')) {
            return 'vne-skills-zh';
          }
          if (id.includes('src/data/techMall.zh.json')) {
            return 'vne-tech-zh';
          }
          if (id.includes('src/data/staticPages.json')) {
            return 'vne-static-pages';
          }
          return undefined;
        },
      },
    },
  },
});
