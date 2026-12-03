import { describe, expect, test } from 'bun:test';
import { collectPages } from './paginatedData';

describe('complete real-data indicators', () => {
  test('includes records beyond the previous 500-record limit', async () => {
    const records = Array.from({ length: 1201 }, (_, id) => ({ id }));
    const pages = [];
    const result = await collectPages(async (from, to) => {
      pages.push([from, to]);
      return { data: records.slice(from, to + 1), error: null };
    });
    expect(result).toHaveLength(1201);
    expect(result[1200]?.id).toBe(1200);
    expect(pages).toEqual([[0, 499], [500, 999], [1000, 1499]]);
  });
  test('does not publish partial indicators after a failed page', async () => {
    await expect(collectPages(async (from) => from === 0
      ? { data: [{ id: 1 }], error: null }
      : { data: null, error: new Error('read failed') }, 1)).rejects.toThrow('read failed');
  });
  test('empty authorized data remains empty', async () => {
    expect(await collectPages(async () => ({ data: [], error: null }))).toEqual([]);
  });
});
