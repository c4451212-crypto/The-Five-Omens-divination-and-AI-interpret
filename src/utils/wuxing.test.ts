import { describe, expect, test } from 'vitest';

import { numToWuXing } from './wuxing';

describe('numToWuXing', () => {
  test('余数计算正确', () => {
    expect(numToWuXing(24)).toBe('金'); // 24%5=4
    expect(numToWuXing(72)).toBe('火'); // 72%5=2
    expect(numToWuXing(100)).toBe('土'); // 100%5=0
    expect(numToWuXing(17)).toBe('火'); // 17%5=2
  });
});

