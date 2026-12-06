import { MAX_DATA_PACK_BYTES, parseDataPack, type DataPack } from './data-pack';

/**
 * The game's Standard data (owner decision, 6 December 2026): the club world shipped with the site, every club,
 * player, coach and competition under the game's own names (`scripts/build-standard-pack.mjs`). The game reads it when
 * a career or friendly starts, so nothing has to be downloaded from elsewhere or chosen on the device. The real data
 * pack stays private with the owner and is no longer read by the game.
 */
export const STANDARD_PACK_URL = '/data/standard-pack.json';
/** Where the game looks for its club data. */
export const PACK_SOURCES: readonly string[] = [STANDARD_PACK_URL];

export type BuiltInPackResult = { status: 'loaded'; pack: DataPack } | { status: 'missing' } | { status: 'failed'; message: string };

type Fetcher = (url: string) => Promise<Pick<Response, 'ok' | 'status' | 'text' | 'headers'>>;
const defaultFetcher: Fetcher = url => fetch(url, { cache: 'no-cache' });

/** The first club data found among `sources`, fully checked; a source without a file is skipped, and a failure is reported only when no source has the data. */
export async function fetchBuiltInPack(fetcher: Fetcher = defaultFetcher, sources: readonly string[] = PACK_SOURCES): Promise<BuiltInPackResult> {
  let failure: BuiltInPackResult | null = null;
  for (const url of sources) {
    const result = await fetchPackFrom(url, fetcher);
    if (result.status === 'loaded') return result;
    if (result.status === 'failed') failure ??= result;
  }
  return failure ?? { status: 'missing' };
}

/** Fetches and fully checks one source; a missing file is not an error. */
async function fetchPackFrom(url: string, fetcher: Fetcher): Promise<BuiltInPackResult> {
  let response: Pick<Response, 'ok' | 'status' | 'text' | 'headers'>;
  try { response = await fetcher(url); } catch { return { status: 'failed', message: 'The club data could not be loaded. Check the connection and try again.' }; }
  // A single-page host may answer a missing file with the game's own page.
  if (response.status === 404 || !response.ok && response.status >= 400 && response.status < 500 || (response.headers.get('content-type') ?? '').includes('text/html')) return { status: 'missing' };
  if (!response.ok) return { status: 'failed', message: 'The club data could not be loaded. Try again later.' };
  const text = await response.text();
  if (text.length > MAX_DATA_PACK_BYTES) return { status: 'failed', message: 'The club data file is too large.' };
  try { return { status: 'loaded', pack: await parseDataPack(text) }; }
  catch (error) { return { status: 'failed', message: error instanceof Error ? error.message : 'The club data could not be read.' }; }
}
