import test from 'node:test';
import assert from 'node:assert/strict';
import {solarToLunar, formatLunarDay, formatLunarMonth, formatLunarDate} from '../extension/lib/lunar.js';

test('2026年春节是正月初一', () => {
    const lunar = solarToLunar(2026, 2, 17);
    assert.equal(lunar.year, 2026);
    assert.equal(lunar.month, 1);
    assert.equal(lunar.day, 1);
    assert.equal(lunar.isLeap, false);
    assert.equal(formatLunarDate(lunar), '正月初一');
});

test('2026-02-15 是腊月二十八', () => {
    const lunar = solarToLunar(2026, 2, 15);
    assert.equal(lunar.month, 12);
    assert.equal(lunar.day, 28);
    assert.equal(formatLunarDate(lunar), '腊月廿八');
});

test('2025年春节是正月初一', () => {
    const lunar = solarToLunar(2025, 1, 29);
    assert.equal(lunar.month, 1);
    assert.equal(lunar.day, 1);
});

test('2027年春节是正月初一', () => {
    const lunar = solarToLunar(2027, 2, 6);
    assert.equal(lunar.month, 1);
    assert.equal(lunar.day, 1);
});

test('2023年闰二月初一', () => {
    const lunar = solarToLunar(2023, 3, 22);
    assert.equal(lunar.month, 2);
    assert.equal(lunar.day, 1);
    assert.equal(lunar.isLeap, true);
    assert.equal(formatLunarMonth(lunar.month, lunar.isLeap), '闰二月');
});

test('农历日名称', () => {
    assert.equal(formatLunarDay(1), '初一');
    assert.equal(formatLunarDay(10), '初十');
    assert.equal(formatLunarDay(11), '十一');
    assert.equal(formatLunarDay(20), '二十');
    assert.equal(formatLunarDay(21), '廿一');
    assert.equal(formatLunarDay(30), '三十');
});

test('超出支持范围时抛错', () => {
    assert.throws(() => solarToLunar(1899, 12, 31), /1900/);
    assert.throws(() => solarToLunar(2101, 1, 1), /2100/);
});
