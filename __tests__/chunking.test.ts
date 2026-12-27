import { describe, expect, it } from 'vitest';
import { chunkText } from '../lib/rag';

const strategies = ['fixed', 'recursive', 'semantic'] as const;
const inputs = [
  'A'.repeat(173),
  'first paragraph\n\nsecond paragraph\nnext line with words.',
  'First sentence. Second sentence? Third one!',
  ' \n\n leading and trailing whitespace \t\n ',
  'a😀b😀c',
  '12345678',
];

describe.each(strategies)('%s chunking invariants', (strategy) => {
  it.each([0, -1, Infinity, -Infinity, NaN, 0.5, Number.MAX_SAFE_INTEGER + 1])(
    'rejects invalid chunk size %s', (size) => {
      expect(() => chunkText('text', strategy, size)).toThrow(RangeError);
    }
  );
  it('does not emit empty chunks', () => {
    expect(chunkText('', strategy, 8)).toEqual([]);
  });
  it.each(inputs)('preserves all text and respects the size bound: %s', (input) => {
    for (const size of [1, 2, 4, 8, 16, 32, input.length]) {
      const chunks = chunkText(input, strategy, size);
      expect(chunks.join('')).toBe(input);
      expect(chunks.every(chunk => chunk.length > 0 && chunk.length <= size)).toBe(true);
    }
  });
});

describe('boundary preference', () => {
  it('keeps a paragraph break intact instead of crossing it', () => {
    expect(chunkText('abc\n\ndefgh', 'recursive', 8)).toEqual(['abc\n\n', 'defgh']);
  });
  it('keeps a sentence boundary instead of crossing it', () => {
    expect(chunkText('One. Two. Three.', 'semantic', 8)).toEqual(['One. ', 'Two. ', 'Three.']);
  });
  it('retains the fixed strategy', () => {
    expect(chunkText('abcdefg', 'fixed', 3)).toEqual(['abc', 'def', 'g']);
  });
});
