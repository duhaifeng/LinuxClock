const TERM_NAMES = [
    '小寒', '大寒', '立春', '雨水', '惊蛰', '春分',
    '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
    '小暑', '大暑', '立秋', '处暑', '白露', '秋分',
    '寒露', '霜降', '立冬', '小雪', '大雪', '冬至',
];

const TARGET_LONGITUDE = [
    285, 300, 315, 330, 345, 0,
    15, 30, 45, 60, 75, 90,
    105, 120, 135, 150, 165, 180,
    195, 210, 225, 240, 255, 270,
];

const APPROX_DATE = [
    [1, 5], [1, 20], [2, 4], [2, 19], [3, 6], [3, 21],
    [4, 5], [4, 20], [5, 6], [5, 21], [6, 6], [6, 21],
    [7, 7], [7, 23], [8, 8], [8, 23], [9, 8], [9, 23],
    [10, 8], [10, 23], [11, 7], [11, 22], [12, 7], [12, 22],
];

const yearCache = new Map();

function deg2rad(degrees) {
    return degrees * Math.PI / 180;
}

function norm360(degrees) {
    const value = degrees % 360;
    return value < 0 ? value + 360 : value;
}

function sunApparentLongitude(jd) {
    const t = (jd - 2451545.0) / 36525;
    const l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t;
    const m = 357.52911 + 35999.05029 * t - 0.0001537 * t * t;
    const mr = deg2rad(m);
    const c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(mr)
        + (0.019993 - 0.000101 * t) * Math.sin(2 * mr)
        + 0.000289 * Math.sin(3 * mr);
    const omega = 125.04 - 1934.136 * t;
    return norm360(l0 + c - 0.00569 - 0.00478 * Math.sin(deg2rad(omega)));
}

function jdFromUtc(year, month, day, hour = 0) {
    let y = year;
    let m = month;
    if (m <= 2) {
        y -= 1;
        m += 12;
    }
    const a = Math.floor(y / 100);
    const b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5 + hour / 24;
}

function jdToBeijingDate(jd) {
    const z = jd + 8 / 24 + 0.5;
    const Z = Math.floor(z);
    let A = Z;
    if (Z >= 2299161) {
        const alpha = Math.floor((Z - 1867216.25) / 36524.25);
        A = Z + 1 + alpha - Math.floor(alpha / 4);
    }
    const B = A + 1524;
    const C = Math.floor((B - 122.1) / 365.25);
    const D = Math.floor(365.25 * C);
    const E = Math.floor((B - D) / 30.6001);
    const day = B - D - Math.floor(30.6001 * E);
    const month = E < 14 ? E - 1 : E - 13;
    const year = month > 2 ? C - 4716 : C - 4715;
    return {year, month, day};
}

function findTerm(year, index) {
    const [month, day] = APPROX_DATE[index];
    let jd = jdFromUtc(year, month, day, 4);
    const target = TARGET_LONGITUDE[index];
    for (let i = 0; i < 8; i++) {
        let diff = target - sunApparentLongitude(jd);
        if (diff > 180)
            diff -= 360;
        if (diff < -180)
            diff += 360;
        jd += diff / 0.9856473;
    }
    const date = jdToBeijingDate(jd);
    return {
        name: TERM_NAMES[index],
        year: date.year,
        month: date.month,
        day: date.day,
    };
}

export function getSolarTermsOfYear(year) {
    if (!yearCache.has(year)) {
        const terms = [];
        for (let i = 0; i < 24; i++)
            terms.push(findTerm(year, i));
        yearCache.set(year, terms);
    }
    return yearCache.get(year);
}

export function getSolarTerm(year, month, day) {
    const found = getSolarTermsOfYear(year).find(term => term.month === month && term.day === day);
    return found ? found.name : null;
}
