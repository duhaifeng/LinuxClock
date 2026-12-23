import {solarToLunar, formatLunarDay, formatLunarMonth, formatLunarDate} from './lunar.js';
import {getSolarTerm} from './solarTerms.js';
import {getFestivals} from './festivals.js';
import {getHolidayInfo} from './holidays.js';

const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日'];

function sameDay(a, b) {
    return a && b && a.year === b.year && a.month === b.month && a.day === b.day;
}

function lunarInfo(year, month, day) {
    try {
        const lunar = solarToLunar(year, month, day);
        return {
            lunar,
            lunarText: lunar.day === 1 ? formatLunarMonth(lunar.month, lunar.isLeap) : formatLunarDay(lunar.day),
            lunarDateText: formatLunarDate(lunar),
        };
    } catch (_error) {
        return {lunar: null, lunarText: '', lunarDateText: '农历超出支持范围'};
    }
}

function buildCell(year, month, day, inMonth, today, selected) {
    const {lunarText, lunarDateText} = lunarInfo(year, month, day);
    const festivals = getFestivals(year, month, day);
    const solarTerm = getSolarTerm(year, month, day);
    const holiday = getHolidayInfo(year, month, day);
    const weekday = new Date(year, month - 1, day).getDay();
    let subtitle = lunarText;
    if (solarTerm)
        subtitle = solarTerm;
    if (festivals.length > 0)
        subtitle = festivals[0];

    return {
        year,
        month,
        day,
        inMonth,
        isToday: sameDay({year, month, day}, today),
        isSelected: sameDay({year, month, day}, selected),
        isWeekend: weekday === 0 || weekday === 6,
        lunarText,
        lunarDateText,
        festivals,
        solarTerm,
        holidayMark: holiday ? holiday.mark : null,
        holidayName: holiday ? holiday.name : null,
        subtitle,
    };
}

export function buildMonthGrid(year, month, selected, today = selected) {
    const first = new Date(year, month - 1, 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const start = new Date(year, month - 1, 1 - mondayOffset);
    const weeks = [];

    for (let week = 0; week < 6; week++) {
        const row = [];
        for (let col = 0; col < 7; col++) {
            const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + week * 7 + col);
            row.push(buildCell(
                date.getFullYear(),
                date.getMonth() + 1,
                date.getDate(),
                date.getMonth() + 1 === month && date.getFullYear() === year,
                today,
                selected,
            ));
        }
        weeks.push(row);
    }

    return {
        year,
        month,
        weekdayLabels: WEEKDAY_LABELS,
        weeks,
    };
}

// 面板顶部已显示今天的日期和农历，选中今天时这里只返回节日、节气和放假信息
export function describeDay(date, today) {
    const {year, month, day} = date;
    const cell = buildCell(year, month, day, true, today, date);
    const parts = [];
    if (!cell.isToday) {
        const weekday = WEEKDAY_LABELS[(new Date(year, month - 1, day).getDay() + 6) % 7];
        parts.push(`${month}月${day}日 周${weekday}`);
        parts.push(cell.lunarDateText === '农历超出支持范围' ? cell.lunarDateText : `农历${cell.lunarDateText}`);
    }
    if (cell.festivals.length > 0)
        parts.push(cell.festivals.join('、'));
    if (cell.solarTerm && !cell.festivals.includes(cell.solarTerm))
        parts.push(cell.solarTerm);
    if (cell.holidayName)
        parts.push(`${cell.holidayName}${cell.holidayMark === '休' ? '放假' : '上班'}`);
    return parts.join(' · ');
}
