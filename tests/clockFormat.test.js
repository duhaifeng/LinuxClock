import test from 'node:test';
import assert from 'node:assert/strict';
import {formatPanelTime, formatPanelDate, formatPanelLunar, formatTopBarClock} from '../extension/lib/clockFormat.js';

test('面板时间与日期格式', () => {
    const date = new Date(2026, 11, 23, 9, 5, 7);
    assert.equal(formatPanelTime(date), '09:05:07');
    assert.equal(formatPanelDate(date), '2026年12月23日 星期三');
    assert.equal(formatTopBarClock(date), '12月23日 周三 09:05:07');
});

test('面板农历格式', () => {
    const date = new Date(2026, 1, 17, 8, 0, 0);
    assert.equal(formatPanelLunar(date), '农历正月初一');
});
