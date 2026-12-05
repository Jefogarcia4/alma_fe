import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Los iPhone con iOS anterior a 16.4 no entienden las expresiones regulares con
 * «lookbehind» (`(?<=…)`, `(?<!…)`): el archivo entero que las contiene falla al cargar.
 * `@react-pdf/textkit` trae una en el partido de palabras con guion, y por ella el PDF del
 * comprobante no se generaba en esos teléfonos (y sin PDF tampoco salía el correo).
 *
 * El plugin la cambia por un divisor equivalente sin lookbehind y, al final del build,
 * falla si alguna dependencia vuelve a meter una en lo que se publica.
 */
function safariRegexCompat(): Plugin {
  const original = 'const AFTER_DASH = /(?<=[^-]-)(?=[^-])/;'

  // Corta después de un guion simple (no doble) que tenga letras a ambos lados, igual que
  // la expresión original: «ropa-de-dama» → «ropa-», «de-», «dama».
  const replacement = `const AFTER_DASH = {
    test: (s) => /[^-]-[^-]/.test(s),
    [Symbol.split]: (s) => {
      const parts = [];
      let start = 0;
      for (let i = 1; i < s.length - 1; i++) {
        if (s[i] === '-' && s[i - 1] !== '-' && s[i + 1] !== '-') {
          parts.push(s.slice(start, i + 1));
          start = i + 1;
        }
      }
      parts.push(s.slice(start));
      return parts;
    },
  };`

  return {
    name: 'safari-regex-compat',
    transform(code, id) {
      if (!id.includes('@react-pdf') || !id.includes('textkit')) return null
      if (!code.includes(original)) {
        this.error(
          '@react-pdf/textkit cambió y ya no trae la expresión que se reemplaza para iOS < 16.4. ' +
            'Revisa safariRegexCompat en vite.config.ts.',
        )
      }
      return { code: code.replace(original, replacement), map: null }
    },
    renderChunk(code, chunk) {
      // Grupos con nombre (`(?<nombre>`) sí funcionan; solo se buscan los lookbehind.
      if (/\(\?<[=!]/.test(code)) {
        this.error(`${chunk.fileName} trae una expresión regular con lookbehind: rompe en iPhone con iOS < 16.4.`)
      }
      return null
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), safariRegexCompat()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  server: {
    port: 5173,

    // Falla en vez de saltar a otro puerto: la lista de CORS del API sólo permite el 5173.
    strictPort: true,
  },
  preview: { port: 4173, strictPort: true },
})
