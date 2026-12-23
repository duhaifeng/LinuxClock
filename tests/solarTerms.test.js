import test from 'node:test';
import assert from 'node:assert/strict';
import {getSolarTerm, getSolarTermsOfYear} from '../extension/lib/solarTerms.js';

test('2026年二十四节气日期', () => {
    const terms = getSolarTermsOfYear(2026);
    assert.equal(terms.length, 24);
    const expected = {
        小寒: '2026-01-05',
        大寒: '2026-01-20',
        立春: '2026-02-04',
        雨水: '2026-02-18',
        惊蛰: '2026-03-05',
        春分: '2026-03-20',
        清明: '2026-04-05',
        谷雨: '2026-04-20',
        立夏: '2026-05-05',
        小满: '2026-05-21',
        芒种: '2026-06-05',
        夏至: '2026-06-21',
        小暑: '2026-07-07',
        大暑: '2026-07-23',
        立秋: '2026-08-07',
        处暑: '2026-08-23',
        白露: '2026-09-07',
        秋分: '2026-09-23',
        寒露: '2026-10-08',
        霜降: '2026-10-23',
        立冬: '2026-11-07',
        小雪: '2026-11-22',
        大雪: '2026-12-07',
        冬至: '2026-12-22',
    };
    for (const term of terms) {
        const key = `${term.year}-${String(term.month).padStart(2, '0')}-${String(term.day).padStart(2, '0')}`;
        assert.equal(key, expected[term.name], term.name);
    }
});

test('按公历日期查询节气', () => {
    assert.equal(getSolarTerm(2026, 12, 22), '冬至');
    assert.equal(getSolarTerm(2026, 12, 23), null);
    assert.equal(getSolarTerm(2026, 4, 5), '清明');
});

test('2025与2027节气日期', () => {
    assert.equal(getSolarTerm(2025, 2, 3), '立春');
    assert.equal(getSolarTerm(2025, 4, 4), '清明');
    assert.equal(getSolarTerm(2025, 12, 21), '冬至');
    assert.equal(getSolarTerm(2027, 2, 19), '雨水');
    assert.equal(getSolarTerm(2027, 6, 6), '芒种');
    assert.equal(getSolarTerm(2027, 8, 8), '立秋');
});
