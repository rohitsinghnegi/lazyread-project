import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
    root: 'src/renderer',
    publicDir: '../../public',
    base: '/',
    server: {
        port: 5174
    },
    resolve: {
        alias: {
            '@renderer': resolve(__dirname, 'src/renderer/src')
        }
    },
    plugins: [react()]
})
