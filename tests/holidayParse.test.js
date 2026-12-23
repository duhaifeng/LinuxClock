import test from 'node:test';
import assert from 'node:assert/strict';
import {parseHolidayCn} from '../extension/lib/holidays.js';

const SAMPLE = {
    year: 2026,
    papers: ['https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm'],
    days: [
        {name: '元旦', date: '2026-01-01', isOffDay: true},
        {name: '元旦', date: '2026-01-04', isOffDay: false},
        {name: '春节', date: '2026-02-17', isOffDay: true},
        {name: '春节', date: '2026-02-14', isOffDay: false},
    ],
};

test('解析 holiday-cn 年度 JSON', () => {
    const parsed = parseHolidayCn(SAMPLE);
    assert.equal(parsed.year, 2026);
    assert.deepEqual(parsed.days, [
        {year: 2026, month: 1, day: 1, mark: '休', name: '元旦'},
        {year: 2026, month: 1, day: 4, mark: '班', name: '元旦调休'},
        {year: 2026, month: 2, day: 17, mark: '休', name: '春节'},
        {year: 2026, month: 2, day: 14, mark: '班', name: '春节调休'},
    ]);
});

test('非法数据抛错', () => {
    assert.throws(() => parseHolidayCn({}), /节假日/);
    assert.throws(() => parseHolidayCn({year: 2026, days: [{name: '元旦'}]}), /节假日/);
});
