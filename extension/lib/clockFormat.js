import {solarToLunar, formatLunarDate} from './lunar.js';

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const SHORT_WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function pad(value) {
    return String(value).padStart(2, '0');
}

export function formatPanelTime(date) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function formatPanelDate(date) {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${WEEKDAYS[date.getDay()]}`;
}

export function formatTopBarClock(date) {
    return `${date.getMonth() + 1}月${date.getDate()}日 ${SHORT_WEEKDAYS[date.getDay()]} ${formatPanelTime(date)}`;
}

export function formatPanelLunar(date) {
    try {
        const lunar = solarToLunar(date.getFullYear(), date.getMonth() + 1, date.getDate());
        return `农历${formatLunarDate(lunar)}`;
    } catch (_error) {
        return '农历超出支持范围';
    }
}

export function formatMonthTitle(year, month) {
    return `${year}年${month}月`;
}
