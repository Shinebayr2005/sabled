# sabled — Хөгжүүлэлтийн төлөвлөгөө (2026-11-30)

> **Чиглэл:** HeroUI-ийн үзэмж, ашиглахад хялбар API + Ant Design-ийн minimal, цэвэр, optimize сайн, баялаг функц.
> Судалгаанаас нэмэлт санаа: Mantine (hooks, theming), Untitled UI (token/Figma уялдаа), Magic UI (хөдөлгөөн), Radix/React Aria (a11y).

## 0. Хадгалах амлалтууд (өөрчлөгдөхгүй)

Аливаа шийдвэр доорхыг эвдэх ёсгүй:

1. **Zero setup** — Provider, context, config шаардахгүй
2. **CSS import хэрэггүй** — стиль автоматаар орно
3. **Imperative API** — `Confirm()`, `Message.success()` хаанаас ч дуудна
4. **Tree-shakeable, жижиг bundle**
5. **variant / color / size / radius** бүх компонентод
6. **Responsive, a11y (ARIA + keyboard), TypeScript native**

---

## 1. Одоогийн байдал — үнэлгээ

| Хэсэг      | Байдал                                                                                                                                        | Асуудал                                                                                                                 |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Компонент  | 16 ш (Button, Input, Textarea, Select, Checkbox, Radio, RadioGroup, Card, Modal, Badge, Progress, Avatar, Spinner, Confirm, Message, Tooltip) | “15+” амлалт хангагдсан ч antd-тай харьцуулахад Form, Table, Tabs, Dropdown, Switch, DatePicker гэх мэт гол хэсэг дутуу |
| Bundle     | `index.esm.js` ≈ **205 KB** (minified, CSS дотроо)                                                                                            | Нэг файл → **tree-shake бодитоор ажиллахгүй**. `sideEffects`, `exports` талбар байхгүй                                  |
| Theme      | `@theme` токенууд (`--color-primary`…) байгаа                                                                                                 | Компонентууд **249 удаа** `bg-gray-*`, `bg-white`, `text-gray-*` шууд бичсэн → токен солиход өөрчлөгдөхгүй              |
| Dark mode  | **Огт байхгүй** (`dark:` 0)                                                                                                                   | Орчин үеийн сангийн суурь шаардлага                                                                                     |
| Тохиргоо   | `tailwind.config.js` (v3 загвар)                                                                                                              | ~~Үхсэн код~~ — залруулга: v4 уншдаг байсан; Phase 0-д `@source inline()` руу шилжүүлсэн                                |
| a11y       | ~52 aria/role                                                                                                                                 | Focus trap, roving tabindex, `aria-live` (Message) системтэй биш                                                        |
| Imperative | `createRoot` тусдаа root                                                                                                                      | Хэрэглэгчийн theme/context алдагдана; body style гараар сэргээдэг (эмзэг)                                               |
| Чанар      | —                                                                                                                                             | Git, test, lint, CI, changelog **байхгүй**. Хувилбар `0.3.81` (patch-ээр л өсгөсөн)                                     |
| Docs       | Vite сайт, 15 хуудас                                                                                                                          | Props table автомат биш, live playground, dark preview байхгүй                                                          |

---

## 2. Архитектурын шийдвэрүүд

### 2.1 Design token систем (HeroUI-аас)

- Семантик токен: `background`, `foreground`, `content1–4`, `default-50…900`, `primary/secondary/success/warning/danger` (50–900 + foreground), `divider`, `focus`, `overlay`.
- Layout токен: `radius-sm/md/lg`, `border-width`, `disabled-opacity`, `shadow-sm/md/lg`.
- Өнгийг **oklch**-оор (v4-тэй нийцтэй, dark-д шилжүүлэхэд хялбар).
- Компонент дотор **зөвхөн семантик класс** (`bg-content1`, `text-foreground`, `bg-default-100`) — шууд gray/white хориглох (lint дүрэм).

### 2.2 Dark mode — zero setup хэвээр

- Анхдагчаар `prefers-color-scheme` дагана.
- `<html class="dark">` эсвэл `data-theme="dark"`-оор хүчээр солино.
- Токенуудыг `:root` + `.dark` дээр дахин тодорхойлно; `@custom-variant dark` ашиглана.

### 2.3 Theme тохируулга (antd ConfigProvider-ийн оронд — Provider-гүй)

- `setTheme({ primary: "#3cd763", radius: "lg" })` — CSS хувьсагч бичдэг функц.
- Эсвэл хэрэглэгч өөрөө `:root { --sb-primary: … }` — CSS injection `insertAt: top` хэвээр тул хэрэглэгч ялна.
- Нэрийн зай: токенуудыг `--sb-*` префикстэй болгож хэрэглэгчийн Tailwind-тай мөргөлдөхөөс сэргийлэх.

### 2.4 Bundle / Tree-shaking (antd-ийн оновчлол)

- Rollup `preserveModules: true` → компонент бүр тусдаа файл.
- `package.json`: `"sideEffects": ["**/*.css", "dist/styles/*"]`, `"exports"` map (`.` + `./button` гэх мэт subpath).
- CSS-ийг **компонент тус бүрээр** inject хийх (зөвхөн импортолсон компонентийн CSS орно) эсвэл нийтлэг токен CSS + компонентын жижиг CSS.
- `size-limit` CI-д: core < 15 KB gzip, Button ганцаараа < 5 KB gzip.
- `"use client"` banner — Next.js App Router-т ажиллахад.
- SSR аюулгүй: `document`/`window` хандалтыг effect дотор.

### 2.5 Imperative API-г бэхжүүлэх

- Нэг удаагийн **singleton host** (`<div id="sabled-root">` + нэг React root) — Message, Confirm, ирээдүйн Notification/Drawer бүгд хуваалцана.
- Scroll lock-ийг нэг util (`useScrollLock`) болгох, давхар modal-д тоолуур ашиглах.
- `Confirm()` → `Promise<boolean>` буцаах (`await Confirm({...})`) + `onOk` async loading (antd шиг).
- `Message.loading()` → `update`/`destroy`, `Message.promise(p, {loading, success, error})`.
- Сонголттой hook: `useMessage()` — context хэрэгтэй үед (амлалтыг эвдэхгүй, нэмэлт).

### 2.6 a11y суурь

- Дотоод hooks: `useFocusTrap`, `useRovingFocus`, `useId`, `useControllableState`, `useClickOutside`, `useFloating` (Tooltip/Select/Dropdown нэг байршуулагчтай).
- Message: `role="status"` / `aria-live="polite"`, error → `assertive`.
- Бүх overlay: Esc, focus буцаах, `aria-modal`.
- Шалгалт: `vitest-axe` + Playwright keyboard тест.

### 2.7 Хөдөлгөөн (Magic UI-гаас санаа, гэхдээ хөнгөн)

- Framer Motion **оруулахгүй** (bundle). CSS keyframe + `@starting-style` + жижиг `usePresence` hook.
- `prefers-reduced-motion` хүндэтгэх; `disableAnimation` prop бүх компонентод.

---

## 3. Үе шатууд

### Phase 0 — Суурь, чанарын хэрэгсэл ✅ (2026-11-30)

- [x] Monorepo: `Shinebayr2005/sabled` repo-гийн түүхийг root руу шилжүүлсэн (`git log --follow` ажиллана)
- [x] **npm workspaces**: `packages/sabled` (npm сан), `apps/docs` (docs сайт, `private`), root lockfile
- [x] ESLint 9 flat config + Prettier; өөрийн `sabled/no-raw-colors` дүрэм; jsx-a11y
- [x] Vitest + Testing Library + axe-core — 37 тест (16 компонентын render + axe, Button/Input/Checkbox/Radio/Modal, `message`/`confirm` imperative)
- [x] Changesets, size-limit, GitHub Actions (`format → lint → typecheck → test → build → size → docs build`)
- [x] `tailwind.config.js`-ийн safelist-ийг `@source inline()` руу шилжүүлж устгасан (залруулга: v4 энэ файлыг **уншдаг** байсан — Tooltip сумны өнгө түүнээс хамааралтай. Build-ийн CSS selector яг ижил гэдгийг шалгасан)
- [ ] Playwright (visual + keyboard) → **Phase 1** руу шилжүүлсэн (light/dark snapshot-той хамт)

**Lint өр (warning, CI-г зогсоохгүй):** `eslint.config.js` → `PHASE_1_DEBT` (raw color ~690), `PHASE_2_DEBT` (a11y 18, react-hooks 8). Тухайн phase дуусахад `error` болгоно.
**Олдсон алдаа (Phase 2):** `Tooltip.closeDelay`, `Message.onDismiss`, `Badge.isOneChar` props зарлагдсан ч ажилладаггүй.
**Size baseline:** бүх сан 29.3 kB, `{ Button }` ганцаараа **20.6 kB** (brotli) → tree-shake бараг ажиллахгүй байгааг баталлаа.

### Phase 1 — Token + Dark mode + Bundle (2 долоо хоног) → **v0.4**

- [ ] Семантик токен систем (2.1), `--sb-*` префикс
- [ ] Шууд өнгийг токен руу шилжүүлэх (компонент бүрээр), `PHASE_1_DEBT`-г хоослох
- [ ] Playwright: light/dark visual snapshot + keyboard, color-contrast axe
- [ ] size-limit: `{ Button }` < 5 kB
- [ ] Dark mode (2.2), `setTheme()` (2.3)
- [ ] `preserveModules`, `exports`, `sideEffects`, `"use client"` (2.4)
- [ ] Singleton host + Promise-based `Confirm` (2.5)
- **Done:** bundle хэмжээ бууралтыг size-limit-ээр баталсан, бүх компонент light/dark visual snapshot-тэй

### Phase 2 — Одоогийн компонентуудыг өнгөлөх (2 долоо хоног) → **v0.5**

- [ ] API нэгтгэх: бүгд `variant · color · size (sm/md/lg) · radius · disabled · className · classNames{slot}` (HeroUI slots)
- [ ] Controlled/uncontrolled (`value`/`defaultValue`/`onChange`) бүх input-д
- [ ] Select: search, multiple, virtual list (antd), keyboard бүрэн
- [ ] Input: `clearable`, `isInvalid` + `errorMessage`, `description`, label placement (HeroUI)
- [ ] Message: `aria-live`, `promise`, `update`; Tooltip/Select нэг `useFloating`
- [ ] a11y hooks (2.6)

### Phase 3 — Шинэ гол компонентууд (3–4 долоо хоног) → **v0.6–0.7**

Эрэмбэ: хамгийн их хэрэглэгддэг нь эхэнд.

| Тэргүүлэх | Компонент                                                          | Санаа авах    |
| --------- | ------------------------------------------------------------------ | ------------- |
| P1        | Switch, Tabs, Dropdown/Menu, Divider, Skeleton, Kbd                | HeroUI        |
| P1        | **Notification** (imperative, гарчиг+тайлбар+action)               | antd          |
| P1        | Drawer (imperative + declarative)                                  | antd          |
| P2        | Accordion, Popover, Breadcrumb, Pagination, Chip/Tag, Alert, Empty | HeroUI / antd |
| P2        | NumberInput, Slider, Rate, Upload                                  | antd          |
| P3        | **Form** (validation, `Form.Item`, rules)                          | antd          |
| P3        | **Table** (sort, filter, pagination, selection, virtual)           | antd          |
| P3        | DatePicker / Calendar, Steps, Tree                                 | antd          |

- Компонент бүр: тест (unit + axe + keyboard), light/dark snapshot, docs хуудас, size-limit бүртгэл.

### Phase 4 — Docs ба DX (зэрэгцээ) → **v0.8**

- [ ] Props table-ийг TS төрлөөс автоматаар (react-docgen-typescript)
- [ ] Live playground (variant/color/size солигч), light/dark toggle
- [ ] Theme builder хуудас (өнгө сонгоод `setTheme` код гаргах)
- [ ] “Copy code”, хайлт (⌘K), Монгол/Англи хэл
- [ ] Migration guide (0.3 → 0.5 breaking changes)

### Phase 5 — Тогтворжуулалт → **v1.0**

- [ ] API freeze, deprecation warning-ууд
- [ ] Performance: React Profiler-ээр re-render шалгах, Table/Select virtual
- [ ] RTL дэмжлэг, i18n locale (товчны текст, DatePicker)
- [ ] Figma kit (сонголттой, Untitled UI-ийн жишээгээр)

---

## 4. Компонент бүрийн “Done” шалгуур

- [ ] Зөвхөн семантик токен, light + dark зөв
- [ ] `variant / color / size / radius / classNames` бүрэн
- [ ] Keyboard бүрэн, axe 0 зөрчил, `prefers-reduced-motion`
- [ ] `forwardRef`, SSR аюулгүй, controlled + uncontrolled
- [ ] Unit + visual тест, docs хуудас + playground
- [ ] size-limit төсөвт багтсан

## 5. Хэмжих үзүүлэлт

| Үзүүлэлт              | Одоо      | v0.5 зорилт   | v1.0 зорилт |
| --------------------- | --------- | ------------- | ----------- |
| Компонент тоо         | 16        | 16 (өнгөлсөн) | 40+         |
| Button ганцаар (gzip) | ~бүх сан  | < 5 KB        | < 4 KB      |
| Dark mode             | ✗         | ✓             | ✓           |
| Тест хамрах           | 0%        | 60%           | 85%         |
| axe зөрчил            | шалгаагүй | 0             | 0           |

## 6. Эрсдэл

- **Breaking change** (токен нэр, `Confirm` Promise) → 0.x дотор хийж, migration guide бичих.
- **CSS auto-inject + tree-shake** зөрчилдөж болно → Phase 1-д эхэлж PoC хийж батлах.
- **Хэт их компонент** → Phase 3-ийг P1-ээр хязгаарлаж, Form/Table-ийг тусад нь төлөвлөх.

## Дараагийн алхам

Phase 0 → git + CI + тест суурь. Дараа нь Phase 1-ийн **tree-shake + CSS inject PoC** (хамгийн эрсдэлтэй техникийн асуудал).
