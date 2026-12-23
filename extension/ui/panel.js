import Clutter from 'gi://Clutter';
import GObject from 'gi://GObject';
import Pango from 'gi://Pango';
import St from 'gi://St';

import {buildMonthGrid, describeDay} from '../lib/calendarModel.js';
import {formatMonthTitle, formatPanelDate, formatPanelLunar, formatPanelTime} from '../lib/clockFormat.js';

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
        this._lunarLabel = new St.Label({style_class: 'linuxclock-lunar'});
        this.add_child(this._timeLabel);
        this.add_child(this._dateLabel);
        this.add_child(this._lunarLabel);

        this.add_child(this._buildToolbar());
        this.add_child(this._buildWeekHeader());

        this._grid = new St.Widget({
            style_class: 'linuxclock-grid',
            layout_manager: new Clutter.GridLayout({
                orientation: Clutter.Orientation.VERTICAL,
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
        this._monthLabel = new St.Label({
            style_class: 'linuxclock-month',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._monthLabel.clutter_text.x_align = Clutter.ActorAlign.CENTER;
        this._nextButton = this._makeNavButton('›', () => this._shiftMonth(1));
        this._todayButton = new St.Button({
            style_class: 'linuxclock-today-button',
            label: '今天',
            can_focus: true,
        });
        this._todayButton.connect('clicked', () => this.showToday());

        bar.add_child(this._prevButton);
        bar.add_child(this._monthLabel);
        bar.add_child(this._nextButton);
        bar.add_child(this._todayButton);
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
        this._dateLabel.set_text(formatPanelDate(now));
        this._lunarLabel.set_text(formatPanelLunar(now));
    }

    showToday() {
        const today = todayParts();
        this._viewYear = today.year;
        this._viewMonth = today.month;
        this._selected = today;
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

        this._detailLabel.set_text(describeDay(this._selected.year, this._selected.month, this._selected.day));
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

        const button = new St.Button({
            style_class: classes.join(' '),
            can_focus: true,
            x_expand: true,
        });

        const box = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            x_expand: true,
        });
        button.set_child(box);

        const top = new St.BoxLayout({x_expand: true});
        const dayLabel = new St.Label({
            text: String(cell.day),
            style_class: 'linuxclock-day-number',
            x_expand: true,
        });
        dayLabel.clutter_text.x_align = Clutter.ActorAlign.CENTER;
        top.add_child(dayLabel);

        if (cell.holidayMark) {
            const mark = new St.Label({
                text: cell.holidayMark,
                style_class: cell.holidayMark === '休' ? 'linuxclock-mark-rest' : 'linuxclock-mark-work',
            });
            top.add_child(mark);
        }
        box.add_child(top);

        const sub = new St.Label({
            text: cell.subtitle,
            style_class: 'linuxclock-day-sub',
        });
        sub.clutter_text.x_align = Clutter.ActorAlign.CENTER;
        sub.clutter_text.ellipsize = Pango.EllipsizeMode.END;
        box.add_child(sub);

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
