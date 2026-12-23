import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Soup from 'gi://Soup?version=3.0';

import {applyHolidayYear, parseHolidayCn} from './holidays.js';

const HOLIDAY_URL = 'https://cdn.jsdelivr.net/gh/NateScarlet/holiday-cn@master';
const FETCHED_YEARS = new Set();
const PENDING_YEARS = new Set();

let session = null;

function cacheDir() {
    return GLib.build_filenamev([GLib.get_user_cache_dir(), 'linuxclock']);
}

function cachePath(year) {
    return GLib.build_filenamev([cacheDir(), `holiday-${year}.json`]);
}

function ensureCacheDir() {
    const dir = Gio.File.new_for_path(cacheDir());
    if (!dir.query_exists(null))
        dir.make_directory_with_parents(null);
}

function readCache(year) {
    const file = Gio.File.new_for_path(cachePath(year));
    if (!file.query_exists(null))
        return null;
    const [, contents] = file.load_contents(null);
    return JSON.parse(new TextDecoder().decode(contents));
}

function writeCache(year, payload) {
    ensureCacheDir();
    const file = Gio.File.new_for_path(cachePath(year));
    file.replace_contents(
        JSON.stringify(payload),
        null,
        false,
        Gio.FileCreateFlags.REPLACE_DESTINATION,
        null,
    );
}

function applyPayload(payload) {
    const parsed = parseHolidayCn(payload);
    applyHolidayYear(parsed.year, parsed.days);
    FETCHED_YEARS.add(parsed.year);
    return parsed.year;
}

function fetchYear(year, onUpdated) {
    if (!session)
        session = new Soup.Session();

    const message = Soup.Message.new('GET', `${HOLIDAY_URL}/${year}.json`);
    session.send_and_read_async(message, GLib.PRIORITY_DEFAULT, null, (source, result) => {
        try {
            const bytes = source.send_and_read_finish(result);
            if (message.get_status() !== Soup.Status.OK)
                throw new Error(`HTTP ${message.get_status()}`);
            const payload = JSON.parse(new TextDecoder().decode(bytes.get_data()));
            applyPayload(payload);
            writeCache(year, payload);
            console.log(`LinuxClock: 已缓存 ${year} 年节假日`);
            onUpdated?.();
        } catch (error) {
            FETCHED_YEARS.delete(year);
            console.warn(`LinuxClock: 获取 ${year} 年节假日失败: ${error.message}`);
        } finally {
            PENDING_YEARS.delete(year);
        }
    });
}

export function ensureHolidayYear(year, onUpdated) {
    if (!year || FETCHED_YEARS.has(year) || PENDING_YEARS.has(year))
        return;

    try {
        const cached = readCache(year);
        if (cached) {
            applyPayload(cached);
            console.log(`LinuxClock: 使用缓存的 ${year} 年节假日`);
            onUpdated?.();
            return;
        }
    } catch (error) {
        console.warn(`LinuxClock: 读取 ${year} 年节假日缓存失败: ${error.message}`);
    }

    PENDING_YEARS.add(year);
    fetchYear(year, onUpdated);
}

export function ensureHolidayYears(years, onUpdated) {
    for (const year of years)
        ensureHolidayYear(year, onUpdated);
}
