import {solarToLunar, isLunarYearEnd} from './lunar.js';
import {getSolarTerm} from './solarTerms.js';

const SOLAR_FESTIVALS = {
    '1-1': '元旦',
    '2-14': '情人节',
    '3-8': '妇女节',
    '5-1': '劳动节',
    '5-4': '青年节',
    '6-1': '儿童节',
    '9-10': '教师节',
    '10-1': '国庆节',
    '12-25': '圣诞节',
};

const LUNAR_FESTIVALS = {
    '1-1': '春节',
    '1-15': '元宵',
    '5-5': '端午',
    '7-7': '七夕',
    '8-15': '中秋',
    '9-9': '重阳',
    '12-8': '腊八',
};

export function getFestivals(year, month, day) {
    const names = [];
    const solarName = SOLAR_FESTIVALS[`${month}-${day}`];
    if (solarName)
        names.push(solarName);

    if (getSolarTerm(year, month, day) === '清明')
        names.push('清明');

    try {
        if (isLunarYearEnd(year, month, day))
            names.push('除夕');
        const lunar = solarToLunar(year, month, day);
        if (!lunar.isLeap) {
            const lunarName = LUNAR_FESTIVALS[`${lunar.month}-${lunar.day}`];
            if (lunarName)
                names.push(lunarName);
        }
    } catch (_error) {
        // 超出农历范围时只保留公历节日
    }

    return names;
}
