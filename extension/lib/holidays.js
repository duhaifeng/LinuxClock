function range(year, month, start, end, name) {
    const items = [];
    for (let day = start; day <= end; day++)
        items.push([year, month, day, '休', name]);
    return items;
}

function days(year, entries) {
    return entries.map(([month, day, mark, name]) => [year, month, day, mark, name]);
}

const RAW = [
    ...days(2025, [
        [1, 1, '休', '元旦'],
        [1, 26, '班', '春节调休'],
        [2, 8, '班', '春节调休'],
        [4, 27, '班', '劳动节调休'],
        [9, 28, '班', '国庆节调休'],
        [10, 11, '班', '国庆节调休'],
    ]),
    ...range(2025, 1, 28, 31, '春节'),
    ...range(2025, 2, 1, 4, '春节'),
    ...range(2025, 4, 4, 6, '清明节'),
    ...range(2025, 5, 1, 5, '劳动节'),
    ...range(2025, 5, 31, 31, '端午节'),
    ...range(2025, 6, 1, 2, '端午节'),
    ...range(2025, 10, 1, 8, '国庆节'),

    ...days(2026, [
        [1, 4, '班', '元旦调休'],
        [2, 14, '班', '春节调休'],
        [2, 28, '班', '春节调休'],
        [5, 9, '班', '劳动节调休'],
        [9, 20, '班', '国庆节调休'],
        [10, 10, '班', '国庆节调休'],
    ]),
    ...range(2026, 1, 1, 3, '元旦'),
    ...range(2026, 2, 15, 23, '春节'),
    ...range(2026, 4, 4, 6, '清明节'),
    ...range(2026, 5, 1, 5, '劳动节'),
    ...range(2026, 6, 19, 21, '端午节'),
    ...range(2026, 9, 25, 27, '中秋节'),
    ...range(2026, 10, 1, 7, '国庆节'),

    ...days(2027, [
        [1, 31, '班', '春节调休'],
        [2, 14, '班', '春节调休'],
        [5, 8, '班', '劳动节调休'],
        [9, 26, '班', '国庆节调休'],
        [10, 9, '班', '国庆节调休'],
    ]),
    ...range(2027, 1, 1, 3, '元旦'),
    ...range(2027, 2, 5, 13, '春节'),
    ...range(2027, 4, 3, 5, '清明节'),
    ...range(2027, 5, 1, 5, '劳动节'),
    ...range(2027, 6, 9, 9, '端午节'),
    ...range(2027, 9, 15, 15, '中秋节'),
    ...range(2027, 10, 1, 7, '国庆节'),
];

const TABLE = new Map();
for (const [year, month, day, mark, name] of RAW)
    TABLE.set(`${year}-${month}-${day}`, {mark, name});

export function getHolidayInfo(year, month, day) {
    return TABLE.get(`${year}-${month}-${day}`) ?? null;
}
