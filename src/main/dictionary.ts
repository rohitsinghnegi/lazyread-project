import natural from 'natural';
import path from 'path';
import { app } from 'electron';

// Determine the path to the WordNet database
const isDev = !app.isPackaged;
const dbPath = isDev
    ? path.join(app.getAppPath(), 'node_modules/wordnet-db/dict')
    : path.join(process.resourcesPath, 'dict');

const wordnet = new natural.WordNet(dbPath);

export interface DefinitionResult {
    synsetOffset: number;
    pos: string;
    lemma: string;
    synonyms: string[];
    gloss: string;
}

export function lookupWord(word: string): Promise<DefinitionResult[]> {
    return new Promise((resolve) => {
        wordnet.lookup(word, (results) => {
            resolve(results as DefinitionResult[]);
        });
    });
}
