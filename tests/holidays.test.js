import test from 'node:test';
import assert from 'node:assert/strict';
import {getHolidayInfo} from '../extension/lib/holidays.js';

test('2026年法定放假与调休', () => {
    assert.deepEqual(getHolidayInfo(2026, 1, 1), {mark: '休', name: '元旦'});
    assert.deepEqual(getHolidayInfo(2026, 1, 4), {mark: '班', name: '元旦调休'});
    assert.deepEqual(getHolidayInfo(2026, 2, 17), {mark: '休', name: '春节'});
    assert.deepEqual(getHolidayInfo(2026, 2, 14), {mark: '班', name: '春节调休'});
    assert.deepEqual(getHolidayInfo(2026, 2, 28), {mark: '班', name: '春节调休'});
    assert.deepEqual(getHolidayInfo(2026, 5, 9), {mark: '班', name: '劳动节调休'});
    assert.deepEqual(getHolidayInfo(2026, 9, 20), {mark: '班', name: '国庆节调休'});
    assert.deepEqual(getHolidayInfo(2026, 10, 10), {mark: '班', name: '国庆节调休'});
});

test('2025与2027关键日期', () => {
    assert.equal(getHolidayInfo(2025, 1, 28).mark, '休');
    assert.equal(getHolidayInfo(2025, 1, 26).mark, '班');
    assert.equal(getHolidayInfo(2027, 2, 5).mark, '休');
    assert.equal(getHolidayInfo(2027, 1, 31).mark, '班');
    assert.equal(getHolidayInfo(2027, 6, 9).mark, '休');
});

test('普通工作日和周末不标记', () => {
    assert.equal(getHolidayInfo(2026, 12, 23), null);
    assert.equal(getHolidayInfo(2026, 12, 26), null);
});

test('无数据年份返回空', () => {
    assert.equal(getHolidayInfo(2024, 10, 1), null);
});
