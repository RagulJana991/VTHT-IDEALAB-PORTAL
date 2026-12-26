import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  assetsInclude: ['**/*.pdf', '**/*.pptx'],

  // Serve from root '/' in both dev and production (aicteidealab.velhightech.com)
  base: '/',



  // Build configuration
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false, // Disable source maps in production
    minify: 'esbuild', // Use esbuild for faster minification

    // Optimize chunk size
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
              return 'react-vendor';
            }
            if (id.includes('recharts')) {
              return 'charts';
            }
          }
        }
      }
    },

    // Performance optimizations
    chunkSizeWarningLimit: 1000,
    cssCodeSplit: true
  },

  // Server configuration for development
  server: {
    port: 5173,
    strictPort: false,
    open: false,
    watch: {
      ignored: ['**/dist.zip']
    },
    hmr: {
      port: 5173,       // Force HMR to always use the server's own port
      host: 'localhost'
    },
    proxy: {
      // Forward all /backend/* requests from Vite dev server → Apache
      // This eliminates CORS errors entirely — the browser only talks to :5173
      '/backend': {
        target: 'http://127.0.0.1',
        changeOrigin: true,
        rewrite: (path) => '/AICTE-VG' + path,
      },
      '/uploads': {
        target: 'http://127.0.0.1',
        changeOrigin: true,
        rewrite: (path) => '/AICTE-VG' + path,
      },
      '/verify-student.php': {
        target: 'http://127.0.0.1',
        changeOrigin: true,
        rewrite: (path) => '/AICTE-VG' + path,
      },
      '/verify-faculty.php': {
        target: 'http://127.0.0.1',
        changeOrigin: true,
        rewrite: (path) => '/AICTE-VG' + path,
      },
      '/verify-school.php': {
        target: 'http://127.0.0.1',
        changeOrigin: true,
        rewrite: (path) => '/AICTE-VG' + path,
      },
      '/schools_registration.php': {
        target: 'http://127.0.0.1',
        changeOrigin: true,
        rewrite: (path) => '/AICTE-VG' + path,
      },
    },
  },

  // Preview server configuration
  preview: {
    port: 4173,
    strictPort: false
  }
}))
