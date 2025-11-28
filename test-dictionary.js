const natural = require('natural');
const wordnet = new natural.WordNet();

const word = 'hello';

console.log(`Looking up "${word}"...`);

wordnet.lookup(word, (results) => {
    if (results.length > 0) {
        console.log('Found definitions:');
        results.forEach((result) => {
            console.log(`- (${result.pos}) ${result.gloss}`);
        });
    } else {
        console.log('No definitions found.');
    }
});
