import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
    interface Window {
        electron: ElectronAPI
        api: {
            getDefinition: (word: string) => Promise<any[]>
        }
    }
}
