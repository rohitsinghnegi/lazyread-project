/// <reference types="vite/client" />

interface Window {
    electron: import('@electron-toolkit/preload').ElectronAPI
    api: {
        getDefinition: (word: string) => Promise<any>
    }
}
