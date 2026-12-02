import { z } from 'zod';

import { clearStorage, getItem, hasItem, removeItem, setItem, setString } from './storage';

const responseDraft = z.object({ text: z.string(), savedAt: z.number() });

describe('storage', () => {
  beforeEach(() => {
    clearStorage();
  });

  it('round-trips a value through setItem and getItem', () => {
    setItem('draft', { text: 'hello', savedAt: 1 });
    expect(getItem('draft', responseDraft)).toEqual({ text: 'hello', savedAt: 1 });
  });

  it('returns null for a missing key', () => {
    expect(getItem('missing', responseDraft)).toBeNull();
  });

  it('returns null when the saved value no longer matches the schema', () => {
    setItem('draft', { text: 'hello' });
    expect(getItem('draft', responseDraft)).toBeNull();
  });

  it('returns null when the saved value is not JSON', () => {
    setString('draft', 'not json');
    expect(getItem('draft', responseDraft)).toBeNull();
  });

  it('removes a value', () => {
    setItem('flag', true);
    expect(hasItem('flag')).toBe(true);
    removeItem('flag');
    expect(hasItem('flag')).toBe(false);
  });
});
