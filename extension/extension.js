import GLib from 'gi://GLib';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import {formatTopBarClock} from './lib/clockFormat.js';
import {ensureHolidayYears} from './lib/holidayLoader.js';
import {LinuxClockPanel} from './ui/panel.js';

export default class LinuxClockExtension extends Extension {
    enable() {
        this._dateMenu = Main.panel.statusArea.dateMenu;
        if (!this._dateMenu) {
            console.warn('LinuxClock: 未找到系统时钟菜单');
            return;
        }

        this._clockDisplay = this._dateMenu._clockDisplay;
        this._originalArea = this._dateMenu.menu.box.get_first_child();
        this._originalArea?.hide();

        this._panel = new LinuxClockPanel();
        this._dateMenu.menu.box.add_child(this._panel);

        const year = new Date().getFullYear();
        ensureHolidayYears([year, year + 1], () => this._panel?.refresh());

        this._openStateId = this._dateMenu.menu.connect('open-state-changed', (_menu, isOpen) => {
            if (isOpen)
                this._panel.showToday();
            this._syncClock();
        });

        this._clockNotifyId = this._dateMenu._clock.connect('notify::clock', () => this._syncClock());
        this._syncClock();
        this._timerId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 1, () => {
            this._syncClock();
            if (this._dateMenu.menu.isOpen)
                this._panel.tick();
            return GLib.SOURCE_CONTINUE;
        });
        console.log('LinuxClock: 已接管顶栏时钟');
    }

    disable() {
        if (this._timerId) {
            GLib.source_remove(this._timerId);
            this._timerId = 0;
        }

        if (this._dateMenu && this._clockNotifyId) {
            this._dateMenu._clock.disconnect(this._clockNotifyId);
            this._clockNotifyId = 0;
        }

        if (this._dateMenu && this._openStateId) {
            this._dateMenu.menu.disconnect(this._openStateId);
            this._openStateId = 0;
        }

        if (this._panel) {
            this._panel.destroy();
            this._panel = null;
        }

        this._originalArea?.show();
        this._originalArea = null;

        if (this._clockDisplay && this._dateMenu?._clock)
            this._clockDisplay.set_text(this._dateMenu._clock.clock);

        this._clockDisplay = null;
        this._dateMenu = null;
    }

    _syncClock() {
        if (this._clockDisplay)
            this._clockDisplay.set_text(formatTopBarClock(new Date()));
    }
}
