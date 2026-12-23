# sabled — 1.0-оос хойших төлөвлөгөө: 100+ үнэгүй компонент ба төлбөртэй хэсэг

> Бичсэн: 2026-12-09. Үндсэн [ROADMAP.md](ROADMAP.md)-ийн үргэлжлэл (0.6 → 1.0 тэнд).
> Зорилго: **үнэгүй цөм 100+ компоненттой** болох (antd, Mantine-ийн хүрээ), дээр нь
> **sabled Pro** гэсэн тусдаа төлбөртэй багц гаргах (MUI X, HeroUI Pro, Tailwind Plus-ийн загвар).

> **Шинэчилсэн 2026-12-10: Wave A–D бүгд 1.0-д багтсан.** 1.1–1.4 гэсэн тусдаа хувилбар байхгүй;
> бүх компонент нэг дор гарна. Төлөвлөгөөнөөс зөрсөн зүйлс:
>
> - AvatarGroup өмнө нь байсан тул оронд нь **NavLink** нэмсэн. **Burger** нэмэлтээр орсон.
> - Indicator → Badge хангаж байна. Calendar → **EventCalendar** нэртэй болсон.
> - ScrollToTop → одоо байгаа **BackTop** хангана. Toast stack → **Message**-ийн `stack` горим.
> - Hooks: `useDebounce`/`useThrottle` → `useDebouncedValue`, `useDebouncedCallback`, `useThrottledCallback`.
>   `useForm` гаргаагүй: Form компонент өөрөө утгыг цуглуулдаг тул давхардана.

---

## 0. Өөрчлөгдөхгүй дүрэм

1. **Үнэгүй цөм үүрд MIT.** Үнэгүй байсан компонентыг хэзээ ч төлбөртэй болгохгүй, функцийг нь хасахгүй.
2. **Pro нь тусдаа package** (`@sabled/pro`): цөмийн zero setup, CSS import хэрэггүй, tree-shake амлалтыг эвдэхгүй.
   Pro-г суулгаагүй хүн нэг ч byte авахгүй.
3. Pro компонент бүр цөмийн token, `classNames`, `variant/color/size/radius`, a11y дүрмийг яг адил дагана.
4. License шалгалт **интернэтгүй** (offline key). Хүчингүй key → зөвхөн dev-д жижиг watermark + console анхааруулга,
   production-ийг хэзээ ч эвдэхгүй (MUI X-ийн аргатай адил).

---

## 1. Бусад library-гаас юу авах вэ (судалгаа)

| Library                             | Хүч чадал (авах зүйл)                                                                                                                            | Сул тал (бид давах зүйл)                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| **Ant Design**                      | Хамгийн өргөн хүрээ (Form, Table, Cascader, Transfer, TreeSelect, Tour, Watermark, QRCode); Typography `ellipsis`/`copyable`; Form-ын validation | Том bundle, ConfigProvider, хуучирсан харагдац, a11y сул                |
| **ProComponents (antd)**            | ProTable/ProForm/ProLayout: CRUD хуудсыг config-оор угсрах                                                                                       | antd-тай хүчтэй холбогдсон, хувилбар хоцордог                           |
| **MUI / MUI X**                     | `slots`/`slotProps`, Data Grid (pin, group, Excel export), Charts, Date Range, Tree View; Pro/Premium-ийн бизнес загвар                          | Emotion runtime, хүнд; Pro нь 2026-04-өөс апп бүрээр лиценз болж үнэтэй |
| **Mantine**                         | 120+ компонент, 70+ hook (`@mantine/hooks`), Spotlight, Dates, Charts — бүгд үнэгүй                                                              | Provider шаарддаг, CSS import заавал                                    |
| **HeroUI (+ Pro)**                  | Харагдац, хөдөлгөөн, React Aria a11y; Pro 118+ компонент, нэг удаагийн төлбөр                                                                    | Багахан хүрээ (Table, Form сул), том dependency                         |
| **Radix / Base UI**                 | Primitive, `asChild`/`render` prop, focus management                                                                                             | Стильгүй — бүгдийг өөрөө хийнэ                                          |
| **React Aria**                      | Олон улсын огноо, `usePress`, хамгийн сайн a11y                                                                                                  | API хүнд, bundle том                                                    |
| **shadcn/ui**                       | Код хэрэглэгчийнх болдог (copy-paste), CLI, blocks registry                                                                                      | Хувилбар шинэчлэх боломжгүй, засвар хэрэглэгч бүр дээр                  |
| **PrimeReact**                      | 80+ компонент, unstyled/pass-through горим, PrimeBlocks (нэг удаагийн төлбөр)                                                                    | Харагдац хуучин, Theme хүнд                                             |
| **Chakra / Ark / Zag**              | State machine-д суурилсан найдвартай логик, recipe                                                                                               | v3 рүү шилжилт хүнд                                                     |
| **Tremor**                          | Dashboard-ын chart, KPI card                                                                                                                     | Зөвхөн dashboard                                                        |
| **Sonner, cmdk, Vaul**              | Toast stack UX, command palette, gesture-тэй drawer                                                                                              | Тус бүр ганц компонент                                                  |
| **Magic UI / Aceternity**           | Хөдөлгөөнтэй landing компонент, Pro template                                                                                                     | Prod апп-д тохиромжгүй, хүнд                                            |
| **AG Grid, KendoReact, Syncfusion** | Enterprise grid, scheduler, gantt; хөгжүүлэгч бүрээр жилийн лиценз ($650–1,300/dev/жил)                                                          | Маш үнэтэй, харагдац хуучин                                             |

**Дүгнэлт:** зах зээл хоёр хуваагдсан: (1) үнэгүй өргөн хүрээтэй (antd, Mantine) ба (2) үнэтэй enterprise хэсэг
(MUI X, AG Grid). Хэн ч **"Provider-гүй, CSS import-гүй, HeroUI шиг гоё, antd шиг өргөн"** гэсэн байрлалыг эзлээгүй.
Энэ бол sabled-ийн байр.

---

## 2. Үнэгүй цөм: 100+ компонент

Одоо **36** компонент (+ CheckboxGroup, RadioGroup, Tab, Calendar зэрэг дэд компонент).
Доорх **68** шинэ компонентыг нэмснээр **104** болно. Hook-ууд тусад нь тоологдоно.

### Wave A — Layout ба Typography (1.0-д орсон)

Хөнгөн, бусад бүх компонент ашиглана. Эхэлж хийнэ.

| #   | Компонент                                  | Санаа авах         |
| --- | ------------------------------------------ | ------------------ |
| 1   | Stack (VStack/HStack)                      | Mantine, Chakra    |
| 2   | Flex                                       | antd               |
| 3   | Grid (Row/Col, responsive span)            | antd, Mantine      |
| 4   | Container                                  | Mantine, MUI       |
| 5   | Center                                     | Mantine            |
| 6   | Space (Space.Compact)                      | antd               |
| 7   | AspectRatio                                | Radix              |
| 8   | ScrollArea                                 | Radix, Mantine     |
| 9   | Splitter (resizable panes)                 | antd 5.21+         |
| 10  | Affix / Sticky                             | antd               |
| 11  | AppShell (header, sidebar, aside)          | Mantine, ProLayout |
| 12  | Text (`truncate`, `lineClamp`, `copyable`) | antd Typography    |
| 13  | Heading / Title                            | antd               |
| 14  | Link                                       | HeroUI             |
| 15  | Kbd                                        | HeroUI, Mantine    |
| 16  | Code / CodeBlock (copy button)             | Mantine            |
| 17  | Blockquote                                 | Mantine            |
| 18  | Mark / Highlight                           | Mantine            |
| 19  | List (ordered, icon)                       | Mantine            |
| 20  | VisuallyHidden                             | Radix              |

### Wave B — Товч ба Form-ын нэмэлт (1.0-д орсон)

| #   | Компонент                          | Санаа авах              |
| --- | ---------------------------------- | ----------------------- |
| 21  | ButtonGroup                        | HeroUI                  |
| 22  | IconButton / CloseButton           | Chakra                  |
| 23  | Toggle                             | Radix                   |
| 24  | ToggleGroup                        | Radix                   |
| 25  | SegmentedControl                   | antd Segmented, Mantine |
| 26  | FloatButton (+ group, back-to-top) | antd                    |
| 27  | CopyButton                         | Mantine                 |
| 28  | PasswordInput (strength)           | Mantine                 |
| 29  | SearchInput                        | antd Input.Search       |
| 30  | InputOTP / PinInput                | shadcn, Mantine         |
| 31  | Autocomplete                       | antd, HeroUI            |
| 32  | Combobox (free text)               | Mantine                 |
| 33  | MultiSelect                        | Mantine                 |
| 34  | TagsInput                          | Mantine                 |
| 35  | Cascader                           | antd                    |
| 36  | TreeSelect                         | antd                    |
| 37  | Transfer                           | antd                    |
| 38  | Rating                             | antd Rate, Mantine      |
| 39  | ColorPicker (+ ColorInput)         | antd, Mantine           |
| 40  | TimePicker                         | antd, Mantine           |
| 41  | DateRangePicker (presets)          | antd RangePicker, MUI X |
| 42  | DateTimePicker                     | Mantine                 |
| 43  | MonthPicker / YearPicker           | Mantine                 |
| 44  | RangeSlider                        | Mantine                 |
| 45  | Mentions                           | antd                    |
| 46  | Fieldset                           | Mantine                 |
| 47  | InputGroup (addon)                 | antd                    |
| 48  | Editable (inline edit)             | Chakra                  |

### Wave C — Data display ба Navigation (1.0-д орсон)

| #   | Компонент                              | Санаа авах    |
| --- | -------------------------------------- | ------------- |
| 49  | Descriptions / DataList                | antd          |
| 50  | Statistic (+ Countdown)                | antd          |
| 51  | Timeline                               | antd, Mantine |
| 52  | Image (preview, fallback, lazy)        | antd          |
| 53  | ImageGroup / Lightbox                  | antd          |
| 54  | Carousel                               | antd, Mantine |
| 55  | QRCode                                 | antd          |
| 56  | Watermark                              | antd          |
| 57  | AvatarGroup                            | HeroUI        |
| 58  | Indicator (dot, count)                 | Mantine       |
| 59  | Calendar (бүтэн сарын харагдац, event) | antd Calendar |
| 60  | Marquee                                | Magic UI      |
| 61  | Breadcrumbs                            | бүгд          |
| 62  | Menu (inline, collapsible nav)         | antd Menu     |
| 63  | Navbar                                 | HeroUI        |
| 64  | Sidebar                                | shadcn        |
| 65  | Anchor (хуудасны TOC)                  | antd          |
| 66  | CommandPalette / Spotlight             | cmdk, Mantine |
| 67  | ContextMenu                            | Radix         |
| 68  | Menubar                                | Radix         |

### Wave D — Feedback, Overlay, Utility (1.0-д орсон)

| #   | Компонент                                               | Санаа авах    |
| --- | ------------------------------------------------------- | ------------- |
| 69  | Banner (хуудасны дээд мэдэгдэл)                         | —             |
| 70  | Result (404, success хуудас)                            | antd          |
| 71  | Popconfirm                                              | antd          |
| 72  | LoadingOverlay                                          | Mantine       |
| 73  | CircularProgress / RingProgress                         | Mantine       |
| 74  | Meter                                                   | React Aria    |
| 75  | HoverCard                                               | Radix         |
| 76  | Tour (onboarding)                                       | antd          |
| 77  | Collapse / Transition                                   | Mantine       |
| 78  | Portal                                                  | Radix         |
| 79  | FocusTrap                                               | Mantine       |
| 80  | ClickOutside / Dismissable                              | —             |
| 81  | ThemeToggle (view transition-тэй)                       | docs-оос      |
| 82  | Highlight (search result)                               | Mantine       |
| 83  | Ellipsis / Truncate (middle)                            | —             |
| 84  | Sortable list (drag, keyboard)                          | dnd-kit санаа |
| 85  | VirtualList                                             | —             |
| 86  | InfiniteScroll                                          | —             |
| 87  | Masonry                                                 | antd 5.24+    |
| 88  | Chart-ийн энгийн хэлбэр: Sparkline, BarList, DonutChart | Tremor        |
| 89  | KPI / StatCard                                          | Tremor        |
| 90  | Rich Empty state-ууд (illustration)                     | —             |
| 91  | NumberFormatter                                         | Mantine       |
| 92  | RelativeTime                                            | —             |
| 93  | FileButton / Dropzone (fullscreen drop)                 | Mantine       |
| 94  | Signature pad                                           | —             |
| 95  | Stepper (vertical wizard + form)                        | Mantine       |
| 96  | Spoiler (дэлгэрэнгүй/хураах)                            | Mantine       |
| 97  | ScrollToTop                                             | antd BackTop  |
| 98  | ErrorBoundary fallback                                  | —             |
| 99  | Toolbar (a11y roving focus)                             | Radix         |
| 100 | Pill (+ PillGroup)                                      | Mantine       |
| 101 | Overlay / Backdrop                                      | Mantine       |
| 102 | AlertDialog (Confirm-ийн JSX хувилбар)                  | Radix         |
| 103 | Sheet (Drawer-ийн mobile gesture)                       | Vaul          |
| 104 | Toast stack (Message-ийн Sonner маягийн stack горим)    | Sonner        |

### Hooks (`sabled/hooks`, тусдаа entry, тоонд орохгүй)

`useDisclosure`, `useClipboard`, `useMediaQuery`, `useDebounce`, `useThrottle`, `useLocalStorage`, `useHotkeys`,
`useClickOutside`, `useIntersection`, `useResizeObserver`, `usePagination`, `useForm` (Form-оос гаргасан), `usePresence`, `useFloating`.
Одоо дотоод байгаа hook-уудыг (usePresence, useFloating, useFocusTrap, useControllable) нийтийн API болгоно.

### Хувилбарын хуваарь (цөөн хувилбар)

- **1.0** — одоогийн 36 компонент + Wave A–D бүгд → **100+ компонент** нэг хувилбарт.
  1.0-ийн дараа зөвхөн patch ба шинэ компонентод minor. Wave бүрийн компонент бүр ROADMAP.md-ийн "Done" шалгуурыг давна
  (axe light/dark, SSR, forwardRef, classNames, docs playground, браузер дээр нүдээр шалгасан).
- Wave-ийн дараалал: Layout эхэлж (бусад нь түүнийг ашиглана), Form дараа нь (хамгийн их хүсэлттэй), Pro-д хэрэгтэй суурь (VirtualList, Sortable) Wave D-д.

### 0.9.x-д шийдээд 1.x-д үлдээсэн өөрчлөлт (API freeze-ийн улмаас)

- **className merge.** Sabled-ийн тавьдаг utility-тай ижил property-ийн хэрэглэгчийн класс (`rounded-full` ба `rounded-md`) Tailwind-ийн дарааллаар шийдэгддэг. Компонент бүрийн root className-д жижиг merge хийж хэрэглэгчийн классыг ялуулах ([0.9.29-review](research/0.9.29-review.md)).
- **Select-ийн өргөн.** Input шиг блок өргөнтэй болгож, `min-w-48`-ийн үхмэл классыг цэвэрлэх ([0.9.32-design](research/0.9.32-design.md)).
- **Талбарын бичгийн жин.** Бүх талбарын утгыг HeroUI, antd, Mantine шиг 400 болгох эсэх; visual baseline шинэчлэлтэй хамт.
- **Дутуу боломж.** antd, Mantine-д байгаад Sabled-д байхгүй prop бүр шалтгаантайгаа [prop-comparison](research/prop-comparison.md)-ийн "Missing" хэсэгт: Slider босоо, Table-ийн дэлгэгддэг мөр ба дүнгийн мөр, Select-ийн `open` ба сонгосон утгын загвар, Tabs-ийн нэмэх/хаах товч, Pagination-ий холбоос, Upload-ийн хавтас гэх мэт.

---

## 3. Төлбөртэй хэсэг: sabled Pro

### 3.1 Юу зарах вэ (зах зээл юунд мөнгө төлдөг)

Хүмүүс **хийхэд долоо хоног зарцуулах, алдаа гаргахад амархан** зүйлд төлдөг: том data grid, chart,
scheduler, бэлэн хуудас. Энгийн товч, input-д хэн ч төлөхгүй (тэд үнэгүй үлдэнэ).

**Pro компонентууд**

| Компонент                    | Агуулга                                                                                                                                               | Өрсөлдөгч                          |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| **DataGrid Pro**             | Virtualization (100k мөр), column resize/reorder/pin, multi-sort, filter UI, row grouping, tree data, inline edit, server-side mode, CSV/Excel export | MUI X Premium, AG Grid Enterprise  |
| **Charts**                   | Line, Area, Bar, Pie/Donut, Radar, Scatter, Heatmap, Funnel, Gauge; dependency-гүй SVG, token-оор өнгө, a11y (хүснэгт fallback)                       | MUI X Charts Pro, Tremor           |
| **Scheduler / Big Calendar** | Өдөр/долоо хоног/сар/agenda, drag-resize, recurring event, timezone                                                                                   | Kendo, Syncfusion, MUI X Scheduler |
| **Gantt**                    | Даалгавар, хамаарал, drag                                                                                                                             | Syncfusion, DHTMLX                 |
| **Kanban**                   | Багана, drag (keyboard ч бас), WIP limit                                                                                                              | —                                  |
| **RichTextEditor**           | Toolbar, mention, markdown shortcut, зураг                                                                                                            | Tiptap Pro                         |
| **AI UI kit**                | Chat thread, prompt input (attachment), streaming markdown, code block, tool-call card, citations                                                     | Vercel AI Elements                 |
| **Form Builder**             | JSON schema → Form, олон алхамтай wizard, conditional field                                                                                           | ProForm                            |
| **FileManager**              | Folder tree, grid/list, upload queue                                                                                                                  | Syncfusion                         |
| **Flow / OrgChart**          | Node-edge diagram, zoom/pan                                                                                                                           | React Flow Pro                     |
| **Spreadsheet (дараа)**      | Формул, сонголт, copy/paste                                                                                                                           | AG Grid, Syncfusion                |

**Blocks ба Template** (Tailwind Plus, HeroUI Pro, PrimeBlocks-ийн загвар)

- 200+ block: dashboard, auth, settings, pricing, landing section, ecommerce, table хуудас.
- 5–8 бүтэн template: Admin dashboard (одоогийн `examples/dashboard`-аас), SaaS landing, CRM, Docs сайт, E-commerce admin.
- `npx sabled add <block>` CLI: block-ийн кодыг хэрэглэгчийн төсөлд хуулна (shadcn-ий давуу тал), харин компонентууд npm-ээс шинэчлэгдэнэ (shadcn-ий сул талыг засна).
- Figma kit (token-той уялдсан).

### 3.2 Үнийн загвар

Зах зээлийн одоогийн үнэ (судалгаанаас, ойролцоо, эх сурвалжууд хоорондоо зөрдөг):
MUI X Pro/Premium: хөгжүүлэгч бүрээр жилд ($180–588/dev/жил, 2026-04-өөс апп бүрээр лиценз),
AG Grid Enterprise ~$1,000+/dev/жил, KendoReact $649–1,199/dev/жил,
Tailwind Plus нэг удаа $299 орчим (баг $979),
HeroUI Pro нэг удаа ~$249–799, PrimeBlocks нэг удаа.

**Санал:** нэг удаагийн төлбөр + 1 жилийн шинэчлэл, дараа нь хүсвэл сунгах (HeroUI Pro, Tailwind Plus загвар).
Жижиг баг, бие даасан хөгжүүлэгчид захиалгат төлбөрөөс илүү үүнийг хүлээн авдаг.

| Багц            | Хэнд                              | Санал болгох үнэ                |
| --------------- | --------------------------------- | ------------------------------- |
| **Solo**        | 1 хөгжүүлэгч, хязгааргүй төсөл    | $149 нэг удаа, сунгалт $79/жил  |
| **Team**        | 10 хүртэл хөгжүүлэгч              | $499 нэг удаа, сунгалт $249/жил |
| **Enterprise**  | Хязгааргүй, priority support, SLA | $1,499+/жил                     |
| **Open source** | Нээлттэй төсөл                    | Үнэгүй (хүсэлтээр)              |

Монгол хэрэглэгчдэд MNT үнэ ба QPay-ээр төлөх боломж (дотоодын давуу тал).
Төлбөр, НӨАТ-ыг Merchant of Record үйлчилгээ (Paddle, Lemon Squeezy гэх мэт) хариуцна.

### 3.3 Техникийн бүтэц

- `@sabled/pro` (npm org `sabled` эсвэл одоо байгаа нэр), peerDependency: `sabled`.
- License key: `setLicenseKey("…")` нэг удаа, эсвэл `SABLED_LICENSE` env. Гарын үсэгтэй (Ed25519) key-г offline шалгана.
- Block/template-ийн эх код: хувийн GitHub repo-д нэвтрэх эрх эсвэл CLI-ээр license-тэй татах.
- Pro компонент бүр цөмийн hook, token дээр баригдана → цөмийг сайжруулах бүрт Pro ч сайжирна.

---

## 4. Ерөнхий цаг хугацаа

| Үе       | Агуулга                                                                |
| -------- | ---------------------------------------------------------------------- |
| 1.0      | 36 компонент + Wave A–D + `sabled/hooks` → 100+ компонент              |
| Pro beta | DataGrid Pro + Charts + 50 block + Admin template                      |
| Pro 1.0  | Scheduler, Kanban, AI UI kit, Form Builder, 200 block, 5 template, CLI |
| Дараа    | Gantt, RichTextEditor, FileManager, Flow, Spreadsheet                  |

## 5. Хэмжих үзүүлэлт

- Үнэгүй: компонентын тоо, npm татан авалт, GitHub од, `{ Button }` bundle (одоогийн хэмжээнээс өсөхгүй).
- Pro: beta хэрэглэгчийн тоо, үнэгүйгээс төлбөрт шилжих хувь, refund хувь.

## 6. Эрсдэл

- **Хүрээ хэт тэлэх:** 68 компонент + Pro зэрэг хийх нь хэцүү → wave бүрийг дуусгаж байж дараагийнх руу шилжинэ, Pro-г зөвхөн цөмийн тогтвортой хэсэг дээр барина.
- **Үнэгүй ба Pro-гийн шугам бүдгэрэх:** "энэ үнэгүй байх ёстой" гомдол → энгийн Table (sort, select, paging) үүрд үнэгүй, зөвхөн virtualization/group/export Pro-д.
- **Засвар үйлчилгээ:** нэг хүн 100+ компонент барих → shared hook/primitive-ийг хамгийн түрүүнд бэхжүүлж, тест, class-conflict guard-ыг бүх шинэ компонентод заавал.
