import localforage from 'localforage';
import { v4 as uuidv4 } from 'uuid';

export interface Highlight {
    id: string;
    text: string;
    color: string; // e.g., '#ffeb3b', '#80d8ff', '#ccff90', '#ff8a80'
    page: number;
    rects: { x: number; y: number; width: number; height: number }[]; // Relative coordinates
    note?: string;
    createdAt: number;
}

export interface Book {
    id: string;
    title: string;
    author?: string;
    cover?: string; // Base64 string of the cover image
    fileData: ArrayBuffer; // The actual PDF file
    addedAt: number;
    lastRead?: number;
    totalPages?: number;
    progress?: {
        page: number;
        scale: number;
        scrollPosition?: number;
    };
    highlights?: Highlight[];
}

const booksStore = localforage.createInstance({
    name: 'pdf-reader',
    storeName: 'books'
});

export const StorageService = {
    async addBook(file: File): Promise<Book> {
        const arrayBuffer = await file.arrayBuffer();
        const id = uuidv4();

        const book: Book = {
            id,
            title: file.name.replace('.pdf', ''),
            fileData: arrayBuffer,
            addedAt: Date.now(),
            progress: {
                page: 1,
                scale: 1.0
            }
        };

        await booksStore.setItem(id, book);
        return book;
    },

    async getBooks(): Promise<Book[]> {
        const books: Book[] = [];
        await booksStore.iterate((value: Book) => {
            // Don't load the full fileData for the list view to save memory
            const { fileData, ...meta } = value;
            books.push(meta as Book);
        });
        return books.sort((a, b) => b.addedAt - a.addedAt);
    },

    async getBook(id: string): Promise<Book | null> {
        return await booksStore.getItem<Book>(id);
    },

    async updateProgress(id: string, page: number, scale: number): Promise<void> {
        const book = await booksStore.getItem<Book>(id);
        if (book) {
            book.progress = { ...book.progress, page, scale };
            book.lastRead = Date.now();
            await booksStore.setItem(id, book);
        }
    },

    async updateTotalPages(id: string, totalPages: number): Promise<void> {
        const book = await booksStore.getItem<Book>(id);
        if (book) {
            book.totalPages = totalPages;
            await booksStore.setItem(id, book);
        }
    },

    async deleteBook(id: string): Promise<void> {
        await booksStore.removeItem(id);
    },

    async updateCover(id: string, cover: string): Promise<void> {
        const book = await booksStore.getItem<Book>(id);
        if (book) {
            book.cover = cover;
            await booksStore.setItem(id, book);
        }
    },

    async saveSettings(settings: any): Promise<void> {
        await booksStore.setItem('user_settings', settings);
    },

    async getSettings(): Promise<any> {
        return await booksStore.getItem('user_settings');
    },

    async addHighlight(bookId: string, highlight: Highlight): Promise<void> {
        const book = await booksStore.getItem<Book>(bookId);
        if (book) {
            book.highlights = [...(book.highlights || []), highlight];
            await booksStore.setItem(bookId, book);
        }
    },

    async removeHighlight(bookId: string, highlightId: string): Promise<void> {
        const book = await booksStore.getItem<Book>(bookId);
        if (book && book.highlights) {
            book.highlights = book.highlights.filter(h => h.id !== highlightId);
            await booksStore.setItem(bookId, book);
        }
    },

    async updateHighlight(bookId: string, highlightId: string, note: string): Promise<void> {
        const book = await booksStore.getItem<Book>(bookId);
        if (book && book.highlights) {
            book.highlights = book.highlights.map(h =>
                h.id === highlightId ? { ...h, note } : h
            );
            await booksStore.setItem(bookId, book);
        }
    }
};
