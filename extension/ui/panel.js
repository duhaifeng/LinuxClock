import Clutter from 'gi://Clutter';
import GObject from 'gi://GObject';
import Pango from 'gi://Pango';
import St from 'gi://St';

import {buildMonthGrid, describeDay} from '../lib/calendarModel.js';
import {formatMonthTitle, formatPanelDate, formatPanelLunar, formatPanelTime} from '../lib/clockFormat.js';
import {ensureHolidayYear} from '../lib/holidayLoader.js';

function todayParts(date = new Date()) {
    return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate(),
    };
}

export const LinuxClockPanel = GObject.registerClass(
class LinuxClockPanel extends St.BoxLayout {
    _init() {
        super._init({
            style_class: 'linuxclock-panel',
            orientation: Clutter.Orientation.VERTICAL,
            x_expand: true,
        });

        const now = new Date();
        this._viewYear = now.getFullYear();
        this._viewMonth = now.getMonth() + 1;
        this._selected = todayParts(now);
        this._dayButtons = [];

        this._timeLabel = new St.Label({style_class: 'linuxclock-time'});
        this._dateLabel = new St.Label({style_class: 'linuxclock-date'});
        this.add_child(this._timeLabel);
        this.add_child(this._dateLabel);

        this.add_child(this._buildToolbar());
        this.add_child(this._buildWeekHeader());

        this._grid = new St.Widget({
            style_class: 'linuxclock-grid',
            layout_manager: new Clutter.GridLayout({
                orientation: Clutter.Orientation.VERTICAL,
                column_homogeneous: true,
            }),
        });
        this.add_child(this._grid);
        this._gridLayout = this._grid.layout_manager;

        this._detailLabel = new St.Label({
            style_class: 'linuxclock-detail',
        });
        this._detailLabel.clutter_text.line_wrap = true;
        this.add_child(this._detailLabel);

        this.tick();
        this._rebuildGrid();
    }

    _buildToolbar() {
        const bar = new St.BoxLayout({
            style_class: 'linuxclock-toolbar',
            x_expand: true,
        });

        this._prevButton = this._makeNavButton('‹', () => this._shiftMonth(-1));
        this._monthButton = new St.Button({
            style_class: 'linuxclock-month-button',
            x_expand: true,
            can_focus: true,
        });
        this._monthLabel = new St.Label({
            style_class: 'linuxclock-month',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._monthLabel.clutter_text.x_align = Clutter.ActorAlign.CENTER;
        this._monthButton.set_child(this._monthLabel);
        this._monthButton.connect('clicked', () => this.showToday());
        this._nextButton = this._makeNavButton('›', () => this._shiftMonth(1));

        bar.add_child(this._prevButton);
        bar.add_child(this._monthButton);
        bar.add_child(this._nextButton);
        return bar;
    }

    _makeNavButton(label, handler) {
        const button = new St.Button({
            style_class: 'linuxclock-nav-button',
            label,
            can_focus: true,
        });
        button.connect('clicked', handler);
        return button;
    }

    _buildWeekHeader() {
        const header = new St.BoxLayout({style_class: 'linuxclock-weekheader'});
        for (const text of ['一', '二', '三', '四', '五', '六', '日']) {
            const label = new St.Label({
                text,
                style_class: 'linuxclock-weekday',
                x_expand: true,
            });
            label.clutter_text.x_align = Clutter.ActorAlign.CENTER;
            header.add_child(label);
        }
        return header;
    }

    tick() {
        const now = new Date();
        this._timeLabel.set_text(formatPanelTime(now));
        this._dateLabel.set_text(`${formatPanelDate(now)} · ${formatPanelLunar(now)}`);
    }

    showToday() {
        const today = todayParts();
        this._viewYear = today.year;
        this._viewMonth = today.month;
        this._selected = today;
        this._rebuildGrid();
    }

    refresh() {
        this._rebuildGrid();
    }

    _shiftMonth(delta) {
        const date = new Date(this._viewYear, this._viewMonth - 1 + delta, 1);
        this._viewYear = date.getFullYear();
        this._viewMonth = date.getMonth() + 1;
        this._rebuildGrid();
    }

    _rebuildGrid() {
        this._monthLabel.set_text(formatMonthTitle(this._viewYear, this._viewMonth));
        this._grid.destroy_all_children();
        this._dayButtons = [];

        const today = todayParts();
        const model = buildMonthGrid(this._viewYear, this._viewMonth, this._selected, today);
        model.weeks.forEach((week, row) => {
            week.forEach((cell, col) => {
                const button = this._createDayButton(cell);
                this._gridLayout.attach(button, col, row, 1, 1);
                this._dayButtons.push(button);
            });
        });

        const detail = describeDay(this._selected, today);
        this._detailLabel.set_text(detail);
        this._detailLabel.visible = detail !== '';
        ensureHolidayYear(this._viewYear, () => this._rebuildGrid());
        if (this._viewMonth === 1)
            ensureHolidayYear(this._viewYear - 1, () => this._rebuildGrid());
        if (this._viewMonth === 12)
            ensureHolidayYear(this._viewYear + 1, () => this._rebuildGrid());
    }

    _createDayButton(cell) {
        const classes = ['linuxclock-day'];
        if (!cell.inMonth)
            classes.push('other-month');
        if (cell.isWeekend)
            classes.push('weekend');
        if (cell.isToday)
            classes.push('today');
        if (cell.isSelected)
            classes.push('selected');
        if (cell.holidayMark === '休')
            classes.push('rest');
        if (cell.holidayMark === '班')
            classes.push('work');
        if (cell.festivals.length > 0 || cell.solarTerm)
            classes.push('special');

        const button = new St.Button({
            style_class: classes.join(' '),
            can_focus: true,
            x_expand: true,
        });

        // 「休/班」叠放在右上角，不占位置，保证日期数字始终居中
        const content = new St.Widget({
            layout_manager: new Clutter.BinLayout(),
            x_expand: true,
            y_expand: true,
        });
        button.set_child(content);

        const box = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            x_expand: true,
            y_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });
        content.add_child(box);

        box.add_child(new St.Label({
            text: String(cell.day),
            style_class: 'linuxclock-day-number',
            x_align: Clutter.ActorAlign.CENTER,
        }));

        const sub = new St.Label({
            text: cell.subtitle,
            style_class: 'linuxclock-day-sub',
            x_align: Clutter.ActorAlign.CENTER,
        });
        sub.clutter_text.ellipsize = Pango.EllipsizeMode.END;
        box.add_child(sub);

        if (cell.holidayMark) {
            content.add_child(new St.Label({
                text: cell.holidayMark,
                style_class: cell.holidayMark === '休' ? 'linuxclock-mark-rest' : 'linuxclock-mark-work',
                x_expand: true,
                y_expand: true,
                x_align: Clutter.ActorAlign.END,
                y_align: Clutter.ActorAlign.START,
            }));
        }

        button.connect('clicked', () => {
            this._selected = {year: cell.year, month: cell.month, day: cell.day};
            if (!cell.inMonth) {
                this._viewYear = cell.year;
                this._viewMonth = cell.month;
            }
            this._rebuildGrid();
        });
        return button;
    }
});
