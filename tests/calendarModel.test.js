import test from 'node:test';
import assert from 'node:assert/strict';
import {buildMonthGrid, describeDay} from '../extension/lib/calendarModel.js';

test('月历以周一开头且固定 42 格', () => {
    const grid = buildMonthGrid(2026, 12, {year: 2026, month: 12, day: 23});
    assert.equal(grid.weeks.length, 6);
    assert.equal(grid.weeks[0].length, 7);
    assert.equal(grid.weekdayLabels.join(''), '一二三四五六日');
    // 2026-12-01 是星期二，所以第一格是 11 月 30 日
    assert.equal(grid.weeks[0][0].day, 30);
    assert.equal(grid.weeks[0][0].inMonth, false);
    assert.equal(grid.weeks[0][1].day, 1);
    assert.equal(grid.weeks[0][1].inMonth, true);
});

test('今日与选中状态', () => {
    const grid = buildMonthGrid(2026, 12, {year: 2026, month: 12, day: 23}, {year: 2026, month: 12, day: 23});
    const cell = grid.weeks.flat().find(item => item.inMonth && item.day === 23);
    assert.equal(cell.isToday, true);
    assert.equal(cell.isSelected, true);
    assert.equal(cell.lunarText, '十五');
});

test('春节格子显示节日和休', () => {
    const grid = buildMonthGrid(2026, 2, {year: 2026, month: 2, day: 17});
    const cell = grid.weeks.flat().find(item => item.year === 2026 && item.month === 2 && item.day === 17);
    assert.equal(cell.subtitle, '春节');
    assert.equal(cell.holidayMark, '休');
});

test('初一显示农历月份', () => {
    const grid = buildMonthGrid(2026, 2, {year: 2026, month: 2, day: 1});
    const cell = grid.weeks.flat().find(item => item.year === 2026 && item.month === 2 && item.day === 17);
    assert.equal(cell.lunarText, '正月');
});

test('选中日详情包含农历和节日', () => {
    assert.equal(describeDay(2026, 2, 17), '农历正月初一  春节  休 · 春节');
    assert.equal(describeDay(2026, 12, 23), '农历冬月十五');
});
