import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockConfig = vi.hoisted(() => ({
  config: { tenor: { apiKey: 'test-tenor-key' as string | undefined, defaultQuery: 'funny' } },
}));
const axiosGet = vi.hoisted(() => vi.fn());

vi.mock('../../../src/shared/config.js', () => mockConfig);
vi.mock('axios', () => ({ default: { get: axiosGet } }));

import { TenorService } from '../../../src/services/tenor.js';

describe('TenorService', () => {
  let tenorService: TenorService;

  beforeEach(() => {
    mockConfig.config.tenor.apiKey = 'test-tenor-key';
    axiosGet.mockReset();
    tenorService = new TenorService();
  });

  it('returns a GIF from the Tenor search results', async () => {
    axiosGet.mockResolvedValue({
      data: { results: [{ itemurl: 'https://tenor.com/view/cat-gif-1' }] },
    });

    const gif = await tenorService.getRandomGif('gatinho');

    expect(gif).toBe('https://tenor.com/view/cat-gif-1');
    expect(axiosGet).toHaveBeenCalledWith(
      'https://tenor.googleapis.com/v2/search',
      expect.objectContaining({ params: expect.objectContaining({ q: 'gatinho', key: 'test-tenor-key' }) })
    );
  });

  it('uses the default query when none is given', async () => {
    axiosGet.mockResolvedValue({ data: { results: [{ url: 'https://tenor.com/view/x' }] } });

    await tenorService.getRandomGif();

    expect(axiosGet.mock.calls[0][1].params.q).toBe('funny');
  });

  it('returns null when there are no results', async () => {
    axiosGet.mockResolvedValue({ data: { results: [] } });

    expect(await tenorService.getRandomGif('nada')).toBeNull();
  });

  it('returns null when the API fails', async () => {
    axiosGet.mockRejectedValue(new Error('network'));

    expect(await tenorService.getRandomGif('erro')).toBeNull();
  });

  it('is disabled and skips the request without an API key', async () => {
    mockConfig.config.tenor.apiKey = undefined;

    expect(tenorService.isEnabled()).toBe(false);
    expect(await tenorService.getRandomGif()).toBeNull();
    expect(axiosGet).not.toHaveBeenCalled();
  });
});
