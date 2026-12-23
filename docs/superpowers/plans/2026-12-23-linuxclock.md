# LinuxClock Implementation Plan

> **For agentic workers:** Implement task-by-task. Steps use checkbox syntax.

**Goal:** 做出可安装的 GNOME Shell 扩展，点击顶栏时钟弹出带农历的万年历。

**Architecture:** 纯 JS 历法引擎 + GNOME Shell 面板接管 `dateMenu`。逻辑与 UI 分离，历法用 Node 测试。

**Tech Stack:** GJS / GNOME Shell 50 ESM 扩展，Node.js 内置 test runner。

## Global Constraints

- 界面中文，24 小时制，显示时:分:秒。
- 周一为一周起始。
- 首版不做通知、勿扰、干支、宜忌。
- 假日数据覆盖 2025–2027。
- 不提交 git，除非用户明确要求。

---

### Task 1: 历法引擎

**Files:**
- Create: `package.json`
- Create: `tests/lunar.test.js`
- Create: `tests/solarTerms.test.js`
- Create: `tests/festivals.test.js`
- Create: `tests/holidays.test.js`
- Create: `tests/calendarModel.test.js`
- Create: `tests/clockFormat.test.js`
- Create: `extension/lib/lunar.js`
- Create: `extension/lib/solarTerms.js`
- Create: `extension/lib/festivals.js`
- Create: `extension/lib/holidays.js`
- Create: `extension/lib/calendarModel.js`
- Create: `extension/lib/clockFormat.js`

- [ ] 先写失败测试，再实现到全部通过。

验证：`npm test`

### Task 2: GNOME 扩展 UI

**Files:**
- Create: `extension/metadata.json`
- Create: `extension/extension.js`
- Create: `extension/ui/panel.js`
- Create: `extension/stylesheet.css`
- Create: `scripts/install.sh`
- Modify: `README.md`

- [ ] 接管系统时钟，弹出面板，禁用后恢复。

验证：安装扩展后点击顶栏时钟。
