/** Collect every authorized page, rejecting failures instead of returning partial metrics. */
export async function collectPages<T>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
  pageSize = 500,
): Promise<T[]> {
  if (!Number.isInteger(pageSize) || pageSize <= 0) throw new Error('Invalid page size');
  const records: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await fetchPage(from, from + pageSize - 1);
    if (error) throw error;
    if (!data) throw new Error('Não foi possível carregar as requisições.');
    records.push(...data);
    if (data.length < pageSize) return records;
  }
}
