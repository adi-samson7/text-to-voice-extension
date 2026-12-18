// Shared by content.js and background.js.
// Chrome's speech engines cut off long utterances (Google voices stop after about
// 15 seconds), so text is spoken in short pieces, one after another.
const MAX_CHUNK = 180;

// Returns the index in `text` where the chunk beginning at `start` should end.
function chunkEnd(text, start) {
    if (text.length - start <= MAX_CHUNK) return text.length;
    const part = text.slice(start, start + MAX_CHUNK);

    // Index just after the last match, ignoring matches too close to the start
    const lastBreak = (regex, skip) => {
        let best = 0;
        for (const m of part.matchAll(regex)) {
            const end = m.index + m[0].length;
            if (end > MAX_CHUNK * 0.3 && !(skip && skip(end))) best = end;
        }
        return best;
    };
    // "1." at the start of a numbered item is not the end of a sentence
    const isListNumber = (end) => /(^|\s)\d+\.$/.test(part.slice(0, end));

    // Prefer a sentence or line end, then a comma, then any space
    const cut = lastBreak(/[.!?…](?=\s)|[。！？]|\n/g, isListNumber)
        || lastBreak(/[,;:](?=\s)/g)
        || lastBreak(/\s/g)
        || MAX_CHUNK;
    return start + cut;
}
