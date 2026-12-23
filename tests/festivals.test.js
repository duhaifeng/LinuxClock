import test from 'node:test';
import assert from 'node:assert/strict';
import {getFestivals} from '../extension/lib/festivals.js';

test('公历节日', () => {
    assert.deepEqual(getFestivals(2026, 1, 1), ['元旦']);
    assert.deepEqual(getFestivals(2026, 10, 1), ['国庆节']);
    assert.deepEqual(getFestivals(2026, 5, 1), ['劳动节']);
});

test('农历节日', () => {
    assert.ok(getFestivals(2026, 2, 17).includes('春节'));
    assert.ok(getFestivals(2026, 2, 16).includes('除夕'));
    assert.ok(getFestivals(2026, 6, 19).includes('端午'));
    assert.ok(getFestivals(2026, 9, 25).includes('中秋'));
});

test('普通日期没有节日', () => {
    assert.deepEqual(getFestivals(2026, 12, 23), []);
});
