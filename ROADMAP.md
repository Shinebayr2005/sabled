# Sabled UI — 0.9.0–0.9.4 Business components

**Төлөв** — 0.8.4 дээр суурилсан 0.9.4 локал багц. Доорх дугаарууд нь хөгжүүлэлтийн үе шат. npm-д нийтлээгүй.

Захиалгын жагсаалтаас хэрэгтэй мөрөө шүүж олох, мэдээллийг засах, батлах, тайлан татах урсгалыг нэг жишээгээр бүрэн ажиллуулна. Одоогийн DataTable нь серверийн хайлт, эрэмбэлэлт, хуудаслалт, баганын тохиргоо, олон мөрийн үйлдэлтэй. Эдгээрийг дахин хийхгүй.

## Хэрэгжүүлэх дараалал

1. [x] **FilterBar** — Төлөв, огнооны муж, дүнгийн хязгаарыг Select, DateRangePicker, NumberInput-ээр сонгоно. Идэвхтэй нөхцөл бүрийг Chip-ээр харуулж, нэгийг эсвэл бүгдийг цэвэрлэнэ. Утсан дээр Sheet дотор засаж Apply дарахад хэрэгжинэ. Cancel хийхэд анхны сонголт хэвээр үлдэнэ.
2. [x] **DataTable** — Одоо байгаа DataQuery-д төрөлжүүлсэн, заавал бус filters нэмнэ. Шүүлт өөрчлөгдөхөд эхний хуудас руу буцаж, өмнөх хүсэлтийг цуцална. Editable ашигласан нүд засах жишээнд Enter хадгалж, Escape цуцална. Серверийн алдаа гарвал бичсэн утгыг хадгалж дахин оролдох боломж өгнө.
3. [x] **DrawerForm** — Drawer болон Form дээр нэмэх, засах маягт угсарна. Талбарын алдаа, давхар хадгалалтаас хамгаалах төлөв, хадгалаагүй өөрчлөлтийг хаахын өмнө confirm ашиглана. Хаахад фокус эхлүүлсэн товч руу буцна.
4. [x] **Захиалгын жишээ ба CSV** — OrderQueue-г өргөтгөж шүүх, засах, сонгосон мөрүүдийг батлах, үр дүнг message-ээр харуулах урсгалыг холбоно. Тусад нь импортлох exportCSV зөвхөн харагдаж буй хуудасны харагдах багануудыг гаргана. Монгол текст, таслал, хашилт, шинэ мөр болон томьёо мэт утгыг тестэлнэ. Бүх үр дүнг татахад серверийн жишээ ашиглана.

## Гаргахын өмнөх гурван шалгалт

- [x] **Үйлдэл ба API** — 0.8.4 хэрэглэгчийн код хэвээр ажиллана. TypeScript, SSR, хоосон үр дүн, серверийн алдаа, удааширч зөрсөн хүсэлт, давхар даралтыг шалгана.
- [x] **Дизайн ба хүртээмж** — 320, 768, 1280, 1920 px дээр light/dark, RTL, touch, keyboard, axe шалгана. Зөвхөн хүснэгтийн дотор хэвтээ гүйлгэнэ. Нээх, хаах, сонгох хөдөлгөөн зөөлөн байна. Reduced motion тохиргоог дагана.
- [x] **Хэмжээ ба баримтжуулалт** — Шинэ заавал суулгах сан, provider, CSS импорт шаардахгүй. Button ≤ 5.45 kB Brotli, тусдаа импортод бизнесийн код орохгүй. Бүтэн ESM-ийн 145.17 kB суурьтай харьцуулж, өсөлтийг тайлагнана. Хязгаарыг автоматаар нэмэхгүй. EN/MN Docs, Playground, API, llms.txt, llms-full.txt, ажиллах TSX жишээг багцтай тулгана.

## Хувилбарын хамрах хүрээ

- 0.9.0 — FilterBar, DrawerForm, exportCSV, OrderQueue. Жишээний өгөгдөл санах ойд хадгалагдана. Бүх мөр татах серверийн гэрээг DataTable Docs-д харуулав.
- 0.9.1 — DataTable-ийн filters, renderPageActions, Editable-ийн асинхрон хадгалалт, SavedViews. Хадгалсан харагдацыг сервер эсвэл localStorage-д бичих эсэхийг хэрэглэгч апп шийднэ.
- 0.9.2 — Kanban картын төлөв солих, Scheduler өдрийн хуваарь. Утсан дээр картыг сонголтоор шилжүүлнэ.
- 0.9.3 — FormBuilder олон алхамтай, нөхцөлт талбар бүхий маягт. Серверийн алдаатай алхам руу буцна.
- 0.9.4 — Давхардсан picker загваруудыг нэгтгэж, Radio-ийн өнгө ба variant-ийн дүрмийг CSS рүү шилжүүлэв. ESM 145.71 kB (+0.54), CJS 145.63 kB (+0.55), Button 5.31 kB (хэвээр). Өмнөх 146 kB хязгаарыг өөрчлөөгүй.

**Дараа авч үзэх** — Олон баганын эрэмбэлэлт, Excel экспорт.

---

# Sabled UI — 0.8.0–0.8.4 хөгжүүлэлтийн төлөвлөгөө

**sabled@0.8.4** хувилбарын төлөвлөгөө болон шалгалтын тайлан.

## 0.8.0 — Charts өргөтгөл

Одоогийн 7 графикийг хэвээр хадгална. Шинэ графикуудыг SVG, Sabled-ийн өнгөний токен, гарын удирдлага, дэлгэц уншигчийн өгөгдлийн хүснэгттэй хийнэ. Provider, CSS импорт, заавал суулгах графикийн сан шаардахгүй. Landing Hero-г өөрчлөхгүй.

| Дараалал | Компонент       | Docs дээр турших жишээ                                          |
| -------- | --------------- | --------------------------------------------------------------- |
| 1        | StackedBarChart | Сарын орлогыг сувгаар давхарлаж, буцаалтыг тэгээс доош харуулах |
| 2        | ScatterChart    | Үнэ ба борлуулалтын хамаарлыг цэгээр харуулах                   |
| 3        | Heatmap         | Захиалгын идэвхийг гараг, цагаар харуулах                       |
| 4        | RadarChart      | Багуудын үзүүлэлтийг ижил хуваариар харьцуулах                  |
| 5        | GaugeChart      | KPI-ийн биелэлтийг зорилт, босго утгатай харуулах               |
| 6        | FunnelChart     | Бүртгэлээс худалдан авалт хүртэлх хөрвөлтийг харуулах           |

- [x] Эхлээд нийтлэг тэнхлэг, өнгө, тоо форматлах, tooltip болон хоосон төлөвийн кодыг дахин ашиглана. Цэг, матриц, нэг утгад тохирох тусдаа TypeScript төрлүүд гаргана.
- [x] Олон цуваатай графикт тайлбараас цуваа нуух, сэргээх боломж нэмнэ. Tooltip-ийн агуулгыг хэрэглэгч өөрчилж болно. Ачаалж буй, хоосон, алдаатай төлөвийг ялгана.
- [x] LineChart, AreaChart, BarChart, CompositeChart, StackedBarChart болон ScatterChart дээр харах муж сонгох, томруулах, анхны мужид буцах удирдлага нэмнэ.
- [x] SVG, PNG экспортын туслах функцийг тусдаа импорттой хийнэ. Браузерын API-г зөвхөн экспорт хийх үед дуудна.
- [x] Шинэ зургаан компонент бүрд Монгол, Англи тайлбар, Playground, API хүснэгт, бие даасан TSX жишээ болон үндсэн тест нэмнэ.

**Шалгуур** — 13 график бүгд docs дээр ажиллаж, 0.7.3-ын хэрэглээний жишээнүүд засваргүй хөрвөнө. Шинэ график тус бүрийн Brotli хэмжээг тусдаа хэмжиж бүртгэнэ.

## 0.8.1 — I шалгалт · Өгөгдлийн зөв байдал

- [x] Хоосон массив, ганц цэг, давхардсан координат, тэг, сөрөг утга, null, NaN, хязгааргүй утга болон ижил min/max-ийг шалгана.
- [x] Давхарласан баганын эерэг, сөрөг нийлбэр, FunnelChart-ийн эхний шатны утга тэг байх тохиолдол, GaugeChart-ийн босго, Heatmap-ийн дутуу нүдийг тооцоолсон жишээтэй тулгана.
- [x] Цуваа нуух, өгөгдөл солих, муж өөрчлөхөд дүрслэл, tooltip болон уншигчийн хүснэгт тохирч байгаа эсэхийг шалгана.

**Дуусах шалгуур** — SVG координатад NaN, Infinity гарахгүй. Илэрсэн алдаа бүрийг давтах тест эхлээд бичиж, засварын дараа бүх нэгж тестийг дахин ажиллуулна.

## 0.8.2 — II шалгалт · Хэрэглээ ба хүртээмж

- [x] 13 графикийг 320, 360, 768, 1440 px өргөнд, цайвар ба бараан горимд шалгав. ScatterChart дээр нэмэлтээр урт Монгол тайлбар туршив.
- [x] Chromium, Firefox, WebKit дээр touch, hover, Tab, сум, Enter, Escape, фокус буцаалт болон муж сонгох үйлдлийг шалгана. Чирэх үйлдэл бүрийг гараар хийх боломжтой болгоно.
- [x] Тайлбарыг мөр шилжүүлж, хүртээмжийн хүснэгт, фокус, хөдөлгөөн багасгах тохиргоо, axe болон браузерын accessibility tree-г шалгав.
- [ ] NVDA эсвэл VoiceOver-оор унших дараалал, дуудлагыг сонсож баталгаажуулах. Энэ орчинд бодит дэлгэц уншигчаар сонсож шалгаагүй.

**Дуусах шалгуур** — хуудасны агуулга дэлгэцийн өргөнөөс хэтрэхгүй, гарын фокус гацахгүй, гол мэдээлэл заагчгүйгээр уншигдана. I шалгалт болон браузерын тестүүдийг дахин ажиллуулна.

## 0.8.3 — III шалгалт · Гүйцэтгэл ба багц

- [x] Ижил төхөөрөмж, браузерт 100, 1,000, 10,000 цэгтэй LineChart, ScatterChart-ийн анхны дүрслэл, шинэчлэлт, муж солих хугацааг 0.8.0-тэй харьцуулна. Удааширсан хэсгийг засаж дахин хэмжинэ.
- [x] Button дангаар импортлоход график, экспортын код болон CSS орохгүйг батална. Button ≤ 5.45 kB, LineChart ≤ 6 kB Brotli. Нийт ESM/CJS хэмжээний өөрчлөлтийг 0.7.3-тай харьцуулж тайлагнана.
- [x] SVG, PNG файлд одоогийн өнгө, шошго, сонгосон муж зөв хадгалагдаж байгаа эсэхийг шалгана.
- [x] Цэвэр build болон npm pack архиваар React 18/19, Vite, Next.js, SSR, hydration, CSS автомат ачаалал, docs ба AI жишээг шалгана.

**Дуусах шалгуур** — өмнөх хоёр шатны тест, lint, typecheck, build, хэмжээний шалгалт тэнцэж, үлдсэн эрсдэл, хэмжилт, өөрчлөлтийг changelog-д бүртгэнэ. Нийтлэх эсэхийг тусад нь шийднэ.

---

## 0.8.4 — Playground болон графикийн засвар

- Brotli хэмжилтээр ESM 145.17 kB, CJS 145.08 kB, LineChart 7.59 kB, StackedBarChart 7.55 kB, Steps 4.56 kB, Button 5.31 kB байв. Шинэ график, ачааллын төлөв болон responsive загвар нэмсний дараа өмнөх хязгаар давсан тул ESM/CJS 146 kB, хоёр график тус бүр 7.7 kB, Steps 4.6 kB болгож шинэчилсэн.

- Бүх Playground-д boolean болон босоо чиглэлийг Switch, сонголтуудыг Chip-ээр удирдана.
- График ачаалах үеийн дүрслэл, tooltip шилжилт, RadarChart-ийн hover хүрээг сайжруулав.

## 0.8.3 хэмжилтийн тайлан

Chromium, 1024 × 768, production build. `npm run bench:charts` командаар нэг удаа халаасны дараах гурван хэмжилтийн медианыг авсан. Хугацаа мс, нүд бүрд 0.8.0 → 0.8.3. Шинэчлэлт нь баруун сум дарах, муж солих нь эхний хагасыг сонгох үйлдэл. Анхны дүрслэлд DOM ба байршлын тооцоо орсон, пиксел зурах хугацаа ороогүй.

| График       |    Цэг | Анхны дүрслэл |    Сонголт |         Муж |
| ------------ | -----: | ------------: | ---------: | ----------: |
| LineChart    |    100 |     1.6 → 1.7 |  0.5 → 0.4 |   0.7 → 0.8 |
| LineChart    |  1,000 |   10.7 → 10.1 |  1.3 → 0.4 |   2.0 → 1.4 |
| LineChart    | 10,000 | 130.4 → 125.1 | 12.6 → 2.8 | 32.9 → 31.3 |
| ScatterChart |    100 |     2.2 → 2.0 |  0.3 → 0.1 |   0.5 → 0.4 |
| ScatterChart |  1,000 |   17.6 → 17.7 |  1.3 → 0.2 |   3.1 → 2.9 |
| ScatterChart | 10,000 | 187.7 → 187.0 | 11.1 → 0.9 | 38.9 → 37.4 |

- 1,174 нэгж тест, 416 браузерын тест тэнцэв. Хуучин 170 TSX жишээ, шинэ 176 жишээг локал архивын төрлөөр шалгаж SSR дээр дүрслэв. 176 жишээг Chromium-д тус бүр ачаалав.
- Brotli хэмжээ ESM 141.19 kB, CJS 141.21 kB. Нийт багцын хязгаарыг 139-өөс 143 kB болгов. Button 5.31 kB, LineChart 5.97 kB.
- 10,000 цэгт анхны ачаалал өндөр хэвээр тул том өгөгдөлд `range` ашиглана. 0.1 мс орчмын ялгаа хэмжилт хооронд хэлбэлздэг.

---

## 0.7.3 тогтвортой байдлын тэмдэглэл

0.7.2 дээрх шинэ API-г хадгална. 0.7.1-ээс шууд шилжих бол /migration дахь нэршлийн өөрчлөлтүүдийг дагана. Hero-г өөрчлөхгүй.

- [x] DataTable — хуудасны хэмжээг солиход эхний хуудаснаас ачаалах, хуудас дамжсан сонголт ба баганын тохиргоог тестлэх.
- [x] Charts — мэдрэгчтэй дэлгэцийн tooltip, гарын удирдлага, урт тайлбарын мөр шилжилт.
- [x] Docs — суулгах командын хувилбарыг package.json-аас авах, хуудсуудын өргөнийг 360 px дээр шалгах.
- [x] AI — хэрэглэгчийн үйлдэлтэй dialog жишээ, архивын төрлөөр хөрвүүлэх ба сервер дээр дүрслэх.
- [x] Хэмжээ — Button 5.31 kB, LineChart 5.15 kB, ESM 137.78 kB. Brotli хязгаарыг өөрчлөөгүй.
- [x] Chromium дээр үндсэн шалгалтууд, Firefox ба WebKit дээр keyboard, charts, static CSS тестүүдийг CI-д нэмэх.

## 0.7.2 хувилбарын тэмдэглэл

### Хувилбарын шийдвэр

0.7.1-ээс 0.7.2 руу шинэчлэхэд хуучин нэр ашигладаг төсөлд кодын өөрчлөлт шаардлагатай. Зөвхөн шинэ API-г хадгалсан. Хуучин нэрсийг орлуулах хүснэгт /migration хуудсанд бий. Нийтлэхээс өмнө хэрэглэгчдэд энэ өөрчлөлтийг мэдэгдэнэ.

### Локал багцыг шалгах дараалал

1. API — Button loading, Modal open, Select native, Sparkline variant болон message тохиргоог TypeScript ба нэгж тестээр батална.
2. Харилцан үйлдэл — идэвхгүй товчны hover, гарын фокус, хөдөлгөөн багасгах тохиргоо, гар утасны хүснэгт, графикийн харанхуй болон цайвар горимыг шалгана.
3. Хэмжээ — тусгаарласан импорт болон бүтэн багцыг хэмжинэ. Статик CSS-д давхардсан бүртгэлүүдийг арилгаж, графикийн өнгө ба хөвөгч цонхны хөдөлгөөн орсон эсэхийг шалгана.
4. Docs — баримтжуулалт, AI жишээ, экспортын жагсаалтыг шинэ багцтай тулгаж, жишээг архивын төрлөөр хөрвүүлнэ.
5. Хүргэлт — локал npm pack архив үүсгэж, шинэ API-г шалгана. npm publish болон deploy тусдаа шийдвэртэй.

### График ба тайлан

- [x] LineChart, AreaChart, BarChart, CompositeChart. Нэг өгөгдлийн загвар, олон цуваа, хоосон болон сөрөг утга, тасарсан шугам, гарын удирдлага, дэлгэц уншигчийн хүснэгт.
- [x] Charts бүлэгт шинэ графикуудыг Sparkline, BarList, DonutChart-тай хамт байрлуулж, шууд турших болон хуулж ашиглах жишээ бэлтгэнэ.
- [x] [Mantine](https://mantine.dev/charts/composite-chart/)-ийн хосолсон дүрслэл, [Ant Design Charts](https://ant-design-charts.antgroup.com/en/components/plots/overview)-ийн тэнхлэг, тайлбар, tooltip-ийг судалж Sabled-ийн SVG болон өнгөний системд нийцүүлнэ.

### P1 — бизнесийн хэрэглээ

- [x] DataTable-д багана нуух, өргөн өөрчлөх, тогтоох, олон мөрийн үйлдэл нэмнэ. Удирдлагатай төлөв, гарын навигац, жижиг дэлгэцийг тестээр батална.
- [x] React Hook Form, Zod ашиглах жишээ, серверийн алдаа харуулах болон олон алхамтай маягт нэмнэ. Үндсэн багцад заавал суулгах хамаарал нэмэхгүй.

### P2 — тохируулга ба AI

- [x] Theme Builder-д JSON буцааж оруулах, өнгөний ялгарал шалгах, компонентын дотоод хэсгүүдийг өөрчлөх жишээ нэмнэ.
- [x] AI лавлахад компонент бүрийн бие даан ажиллах TSX жишээ оруулж CI дээр суулгасан багцын эсрэг хөрвүүлнэ.
- [x] Бүх үе шатанд Hero-ийн дүрслэл, хөдөлгөөн, provider болон CSS импорт шаардахгүй хэрэглээг хадгална. Button-ийн Brotli хэмжээ 5.45 kB дотор байна.

## 0.7.2 хувилбарын бэлтгэл

Үндсэн зарчим нь provider, CSS import, нэмэлт тохиргоогүй хэрэглээ. Нүүр хуудасны Hero болон хөдөлгөөнийг хадгалж анхны HTML-д оруулсан.

- [x] 0.x хувилбарын хуучин prop нэр, утгыг хасаж, шилжилтийн заавар болон API тестүүдийг шинэчлэв.
- [x] Button загвартайгаа 5.31 kB, LineChart 5.09 kB, бүтэн ESM сан 137.87 kB (Brotli). Хэмжээний төсөв тус бүр 5.45, 6 болон 139 kB.
- [x] DataTable серверийн шүүлт, эрэмбэ, хуудаслалт, мөр сонголт, хүсэлт цуцлалт, дахин оролдлогыг дэмжинэ.
- [x] Хяналтын самбар, нэвтрэх маягт, тохиргоо, захиалга батлах жишээг серверт холбох функцтэй бэлтгэв.
- [x] Docs хуудас бүрт интерактив жишээ, тохирох компонентуудад prop удирдлага, theme экспорт, гарын удирдлагын заавар нэмэв.
- [x] AI лавлахыг нийтийн экспорт, төрөл, hooks, функц, docs-ийн жишээнээс үүсгэнэ.
- [x] Хайлтыг тусад нь ачаалж, хуудасны metadata, robots.txt болон домэйн тохируулахад sitemap үүсгэнэ.

Энэ нь локал бэлтгэл. npm нийтлэл болон production deploy тусдаа хийгдэнэ.

## Өмнөх төлөвлөгөө (2026-11-30)

Доорх хувилбарын дараалал, landing хуудасны хугацаа болон ажлын төлөв нь тухайн үеийн түүхэн тэмдэглэл юм.

> **Чиглэл:** HeroUI-ийн үзэмж, ашиглахад хялбар API + Ant Design-ийн minimal, цэвэр, optimize сайн, баялаг функц.
> Судалгаанаас нэмэлт санаа: Mantine (hooks, theming), Untitled UI (token/Figma уялдаа), Magic UI (хөдөлгөөн), Radix/React Aria (a11y).
>
> 1.0-оос хойших 100+ компонент ба sabled Pro-гийн төлөвлөгөө: [ROADMAP-1.x.md](ROADMAP-1.x.md).

## 0. Хадгалах амлалтууд (өөрчлөгдөхгүй)

Аливаа шийдвэр доорхыг эвдэх ёсгүй:

1. **Zero setup** — Provider, context, config шаардахгүй
2. **CSS import хэрэггүй** — стиль автоматаар орно
3. **Imperative API** — `Confirm()`, `Message.success()` хаанаас ч дуудна
4. **Tree-shakeable, жижиг bundle**
5. **variant / color / size / radius** бүх компонентод
6. **Responsive, a11y (ARIA + keyboard), TypeScript native**

---

## 1. Одоогийн байдал (Phase 0-ийн дараа)

| Хэсэг     | Байдал                                                     | Үлдсэн асуудал                                                                                         |
| --------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Repo      | Monorepo (`packages/sabled`, `apps/docs`), CI ногоон       | —                                                                                                      |
| Чанар     | ESLint, Prettier, 37 тест + axe, size-limit, Changesets    | Visual (light/dark) тест байхгүй                                                                       |
| Компонент | 16 ш, нэг компонент = нэг хавтас                           | Зарим prop ажилладаггүй (`closeDelay`, `onDismiss`, `isOneChar`)                                       |
| Bundle    | 29.3 kB бүтэн, `{ Button }` ганцаараа **20.6 kB** (brotli) | Tree-shake ажиллахгүй (CSS нэг дор inject)                                                             |
| Theme     | `@theme` токен цөөхөн                                      | ~690 газар шууд өнгө, **dark mode байхгүй**                                                            |
| CSS       | Автоматаар `<head>`-д орно                                 | Tailwind **preflight** хэрэглэгчийн апп руу орж reset хийдэг; d.ts дотор `import "./styles/index.css"` |
| Docs      | Vite сайт, 15 хуудас                                       | Нүдээр шалгаагүй, props table гараар, dark preview байхгүй                                             |

---

## 2. Архитектурын шийдвэрүүд

### 2.1 Design token систем (HeroUI-аас)

- Семантик токен: `background`, `foreground`, `content1–4`, `default-50…900`, `primary/secondary/success/warning/danger` (50–900 + foreground), `divider`, `focus`, `overlay`.
- Layout токен: `radius-sm/md/lg`, `border-width`, `disabled-opacity`, `shadow-sm/md/lg`.
- Өнгийг **oklch**-оор (v4-тэй нийцтэй, dark-д шилжүүлэхэд хялбар).
- Компонент дотор **зөвхөн семантик класс** (`bg-content1`, `text-foreground`, `bg-default-100`) — шууд gray/white хориглох (lint дүрэм).

### 2.2 Dark mode — zero setup хэвээр

- **Opt-in:** `<html class="dark">` эсвэл `data-theme="dark"` (OS-ийг автоматаар дагахгүй).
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

## 3. Үе шатууд (жижиг алхмаар, 0.x дотор)

> Зарчим: **хувилбарыг аль болох цөөн өсгөнө.** 0.4.x = одоо байгаа зүйлийг бэхжүүлэх (зөвхөн patch), **0.6** = бүх шинэ компонент нэг дор (0.5-г алгасна), **1.0** = төлөвлөсөн бүх зүйл дууссан үед. Чанарын босго: antd + HeroUI-ийн холимог дизайн, хоёулангаас нь сайн ажиллагаа, тэдний дутагдлыг нөхсөн. Алхам бүрт docs-ийг **нүдээр шалгаж**, ажил бүр дуусмагц **тусдаа commit**.

### ✅ Алхам 0 — Суурь, monorepo (2026-11-30)

- [x] Monorepo: `Shinebayr2005/sabled`-ийн түүхийг root руу (`git log --follow` ажиллана), npm workspaces
- [x] ESLint 9 + Prettier, `sabled/no-raw-colors` дүрэм, jsx-a11y
- [x] Vitest + Testing Library + axe-core (37 тест), size-limit, Changesets, GitHub Actions CI
- [x] Нэг компонент = нэг хавтас (`src/components/<name>/`), public API ижил
- [x] `tailwind.config.js` safelist → `@source inline()` (CSS ижил гэдгийг шалгасан)

Lint өр: `PHASE_1_DEBT` (raw color), `PHASE_2_DEBT` (a11y, react-hooks) — warning.

### ✅ Алхам 1 — Docs-ийг нүдээр шалгаж, алдаа засах (0.4.0-д орсон)

- [ ] Docs-ийн 15 хуудас бүрийг browser-оор (desktop + mobile) шалгах, жагсаалт гаргах
- [ ] Компонентын харагдах/ажиллах алдааг засах (тус бүр commit + тест)
- [ ] Ажилладаггүй props: `Tooltip.closeDelay`, `Message.onDismiss`, `Badge.isOneChar`
- [ ] Docs сайтын өөрийн алдаа (layout, mobile nav, код жишээ буруу) засах
- [ ] d.ts доторх CSS import-ыг арилгах (TS шинэ хувилбарт хэрэглэгчид алдаа өгнө)
- **Done:** хуудас бүр desktop/mobile дээр эвдрэлгүй, олдсон алдаа бүр засагдсан эсвэл ROADMAP-д бүртгэгдсэн ✅ (2026-11-30: 13/13 засагдсан)

#### Аудитын үр дүн (2026-11-30, 17 хуудас, desktop + 375px mobile)

Console алдаа, хэвтээ overflow аль ч хуудсанд алга. Олдсон зүйлс:

| #   | Хаана                 | Алдаа                                                                                        | Төрөл        | Төлөв                                               |
| --- | --------------------- | -------------------------------------------------------------------------------------------- | ------------ | --------------------------------------------------- |
| 1   | Checkbox              | `color` ажилладаггүй — native checkbox `text-*`-ийг тоохгүй, бүгд browser-ийн цэнхэр         | сан          | ✅                                                  |
| 2   | Progress              | `showValueLabel` нь `label`-гүй үед хувь харуулдаггүй                                        | сан          | ✅                                                  |
| 3   | Avatar                | `isBordered` харагддаггүй (цагаан дэвсгэр дээр цагаан ring)                                  | сан          | ✅                                                  |
| 4   | Badge                 | `content=""` dot болохгүй, том дөрвөлжин гардаг (docs “dot badge” гэж харуулдаг)             | сан          | ✅                                                  |
| 5   | Confirm               | Esc-ээр хаагддаггүй, `role="dialog"` байхгүй, focus dialog руу ордоггүй                      | сан, a11y    | ✅                                                  |
| 6   | Modal                 | Нээгдэхэд focus ордоггүй, Tab ард байгаа хуудас руу гардаг, хаахад focus буцдаггүй           | сан, a11y    | ✅                                                  |
| 7   | Select, Tooltip       | `overflow-hidden` эцэг дотор тасардаг (portal байхгүй)                                       | сан          | ✅                                                  |
| 8   | Tooltip               | Сум нь өнгө зөрсөн хүрээтэй ромб шиг харагддаг                                               | сан          | ✅                                                  |
| 9   | Input (flat)          | Focus үед харагдах тэмдэг байхгүй                                                            | сан, a11y    | ✅                                                  |
| 10  | Tooltip/Message/Badge | `closeDelay`, `onDismiss`, `isOneChar` ажилладаггүй                                          | сан          | ✅                                                  |
| 11  | Docs                  | Mobile дээр API table-ийн TYPE багана үсэг үсгээр тасардаг                                   | docs         | ✅                                                  |
| 12  | Docs                  | Нүүр хуудас “17+ Components” (16 бий), “Tree-shakeable” гэж бичсэн (Алхам 4 хүртэл үнэн биш) | docs         | ✅                                                  |
| 13  | Docs                  | Variants хэсгүүдэд код жишээ дутуу, өнгөний жишээ зарим өнгийг алгасдаг                      | docs (жижиг) | ✅ (Select-д secondary/warning өнгө алга → Алхам 6) |

### ✅ Алхам 2 — Design token + Dark mode → **v0.4.0** (2026-12-03)

- [x] Семантик токен (2.1): `background`, `foreground`, `content1-4`, `default-50…900`, өнгө бүр (+ `info`) 50–900 + foreground. Shade-үүд `color-mix()`-ээр үндсэн өнгөнөөс гардаг тул `--color-primary`-г солиход бүгд дагана (`scripts/gen-tokens.mjs`)
- [x] Шууд өнгийг токен руу (codemod), `no-raw-colors` → **error**. Solid дүүргэлт = үндсэн өнгө + `-foreground` (shade dark-д урвуу эргэдэг тул)
- [x] Dark mode: `.dark` / `data-theme="dark"` (**opt-in** — OS-ийг автоматаар дагавал light апп дотор компонент харанхуй болох эрсдэлтэй тул 2.2-оос өөрчилсөн)
- [x] Docs-д light/dark солигч; бүх компонент dark дээр шалгагдсан (Modal-ийн цагаан inline дэвсгэр олдож засагдсан)
- [x] Preflight хасагдсан: `styles/reset.css` зөвхөн `.sb` элементүүдийг reset хийнэ. `/plain.html` (Tailwind-гүй host) дээр баталгаажсан
- Bundle: 30.2 → **28.9 kB** (preflight + safelist хасагдсан), `{ Button }` 19.4 kB

### ✅ Алхам 3–6 — **v0.4.0**-д нэгтгэж гаргасан (2026-12-04)

Хэрэглэгчийн хүсэлтээр алхам 3–6-г нэг 0.4.0 хувилбарт оруулсан.

- [x] `setTheme()` / `resetTheme()`: өнгө, foreground, radius (`none/sm/md/lg`), фонт, mode; бүх хуудас эсвэл `target` элемент. Docs: Theming хуудас (live builder)
- [x] Tree-shaking: ESM `preserveModules`, компонент бүр өөрийн CSS-ийг inject хийнэ (base нэг удаа), `exports`, `sideEffects`, `"use client"`, .d.ts-ээс CSS import хасагдсан. **`{ Button }` 19.7 → 4.87 kB**
- [x] `await confirm()` → `Promise<boolean>`, async `onConfirm` (spinner, reject үед нээлттэй үлдэнэ); `message.loading/update/promise`
- [x] API нэгтгэл: `size` sm/md/lg бүх газар, бүрэн өнгөний багц, `isDisabled`/`isInvalid` alias
- [x] a11y + react-hooks lint өр 0, бүх дүрэм error
- [x] Playwright (CI): keyboard, light/dark axe (color-contrast орсон), plain host page. Pixel snapshot-ын оронд axe ашигласан (OS хоорондын зөрүүгээс зайлсхийх)
- [x] Contrast засвар: success/info foreground хар, danger `#e11d48`

### Алхам 7 — Бэхжүүлэлт → **v0.4.x** (patch-ууд)

Шинэ боломж биш, одоо байгаа зүйлийг найдвартай болгоно. Замдаа олдсон алдааг тэр дор нь засна.

- [x] Жишээ апп-ууд (`examples/vite-app`, `examples/next-app`): build, SSR, tree-shaking, CSS inject, dark mode шалгагдсан. Олдсон: SSR HTML-д стиль байхгүй → нэмэлт `sabled/styles.css` (0.4.1)
- [x] `classNames={{ slot }}` API: 14 компонент + `confirm()`/`message()` (0.4.1)
- [x] Controlled / uncontrolled тест бүх input-д, `onValueChange`, `onClear`, Input clear бодит event илгээдэг (0.4.1)
- [x] Imperative host: нэг React root, Modal + confirm нэг scroll-lock, scrollbar нөхөлт (0.4.1)
- [x] Docs props хүснэгт TS төрлөөс автоматаар (`react-docgen-typescript`) (0.4.1)
- [x] Компонент бүрийг antd + HeroUI-тэй харьцуулж, дутуу prop/төлөв/a11y-г нөхөх (2 дахь шат 2026-12-07)
  - [x] Button: `isIconOnly`, `isLoading`, `href` (холбоос болж рендерлэнэ)
  - [x] Input: password харах/нуух товч, `showCount` + `maxLength`
  - [x] Checkbox: `label` ReactNode
  - [x] Badge: `max` (99+), `showZero`
  - [x] Tooltip: Escape-ээр хаагдана (WCAG 1.4.13), controlled `isOpen`/`defaultOpen`/`onOpenChange`, `trigger` (hover/focus/click), `offset`
  - [x] Modal: `placement` (center/top), `scrollBehavior` (inside/outside), `backdrop` (opaque/blur/transparent)
  - [x] Spinner: children-ийг бүрхэх горим (antd Spin), `delay`, `role="status"` (a11y)
  - Шинэ дэд компонент (CheckboxGroup, AvatarGroup, ButtonGroup) → 0.5.0-д гарсан
  - [x] Card: `title`/`extra`/`cover`, `isLoading`, `isDisabled`; Avatar: `icon`, `getInitials`, src солигдоход дахин оролдоно
  - [x] Textarea: `isClearable`, `maxRows` үед autosize; Input: `isClearable` alias; Checkbox: label-ийг `children`-ээс (SSR алдааг зассан)
  - [x] RadioGroup/CheckboxGroup: `options`, `onValueChange`; Select: `onValueChange`, `onOpenChange`, `maxTagCount`, Home/End
  - [x] confirm(): ReactNode `title`/`content`, `maskClosable`, `showCancel`; message(): `key`
  - [x] Spinner, Button, notification(): `classNames`

### Алхам 8 — Бүх шинэ компонент → **v0.6.0**

> Тэмдэглэл: Wave 1–4 нь төлөвлөснөөс өөрөөр **v0.5.0** болж 2026-12-06-нд npm-д гарсан. Дараагийн минор (энэ шатны бэхжүүлэлт + docs) нь **v0.6.0** болно (`.changeset/older-components-gaps.md`).

Бүгдийг нэг минор хувилбарт. Компонент бүр antd + HeroUI-ийн давуу талыг хослуулна (HeroUI-ийн үзэмж/DX, antd-ийн баялаг функц/оновчлол).

| Бүлэг       | Компонент                                          | Санаа авах    |
| ----------- | -------------------------------------------------- | ------------- |
| Үндсэн      | Switch, Tabs, Divider, Skeleton                    | HeroUI        |
| Overlay     | Dropdown/Menu, **Notification**, Drawer            | HeroUI / antd |
| Харуулах    | Accordion, Popover, Pagination, Chip, Alert, Empty | HeroUI / antd |
| Оруулах     | NumberInput, Slider, Upload                        | antd          |
| Өгөгдөл     | **Form**, **Table**                                | antd          |
| Огноо/бүтэц | DatePicker, Steps, Tree                            | antd          |

Компонент бүр: unit + keyboard + axe тест, light/dark Playwright, docs хуудас, size-limit төсөв, docs дээр нүдээр шалгах.

Давалгаагаар (wave) хийнэ, тус бүр тусдаа commit:

- [x] **Wave 1:** Divider, Skeleton, Chip, Alert, Empty, Switch (тус бүр 2.5–3.9 kB brotli)
- [x] **Wave 2:** Tabs, Accordion, Popover, Pagination, Dropdown (тус бүр 3.9–5.3 kB; floating байрлал, dismiss, controlled state-ийн нийтлэг hook)
- [x] **Wave 3:** Drawer, Notification, NumberInput, Slider, Upload (тус бүр 4.7–5.7 kB; Upload нь өөрийн `upload()` функц, progress, retry, abort)
- [x] **Wave 4:** Form, Table, DatePicker, Steps, Tree; дэд компонент (CheckboxGroup, AvatarGroup, ButtonGroup) (Form нь browser-ийн шалгалт + validate + server алдаа; Calendar тусдаа export)

### Алхам 7.5 — Docs-ийн шинэ дизайн (0.6-аас өмнө)

Зорилго: мэргэжлийн, орчин үеийн баримт бичгийн сайт. Гол дүр нь **амьд жишээ + API**, чимэглэл биш.

Шийдвэрүүд:

- **Бүтэц:** 3 багана: sidebar (навигаци) | контент (уншихад тохиромжтой өргөн) | "On this page" (scrollspy). Өргөн дэлгэцэнд хоосон зай үлдэхгүй, гар утсанд drawer + эвхэгддэг TOC.
- **Систем:** zinc саарал гадаргуу, ганц indigo accent, Inter + JetBrains Mono, токеноор (CSS хувьсагч) light/dark, gray-г урвуулах hack-ийг арилгана.
- **Онцлог (signature):** `Example` блок: preview, доор нь код (урт кодыг хураана), хуулах, **жишээ тус бүрийн light/dark сэлгүүр**. sabled-ийн dark mode зөвхөн `.dark` класс гэдгийг шууд харуулна.
- **Чимэглэлийн төсөв:** ганцхан цэгэн тор, зөвхөн preview canvas-д (рендерийн талбайг заана).

Ажлууд (тус бүр тусдаа commit):

- [x] Токен, фонт, layout shell (header, sidebar, контент, TOC), hash → жинхэнэ зам (`/components/button#variants`), хуучин `#button` холбоосыг дамжуулна
- [x] ⌘K хайлт (хуудас, хэсэг, prop), TOC scrollspy, гарчгийн anchor холбоос, өмнөх/дараах
- [x] `Example` блок, light/dark код өнгө, хариуцлагатай (responsive) prop хүснэгт, хуудасны толгой (breadcrumb, тайлбар, GitHub эх код)
- [x] Бүх хуудсыг шинэ блок руу шилжүүлэх
- [x] Introduction-ийг docs-ийн тойм болгох (маркетингийн landing биш)
- [x] 390 / 768 / 1440 / 1920 / 2560 дэлгэцэнд нүдээр шалгах, axe, keyboard

> **Танилцуулах (landing) хуудас 1.0 гарсны дараа.** Одоогийн ажил зөвхөн баримт бичгийн хэсэг.

### Docs сайжруулалт (алхам бүртэй зэрэгцээ)

- [x] Props table-ийг TS төрлөөс автоматаар (0.4.1)
- [x] Live playground: удирдлага TS төрлөөс автоматаар, код шууд шинэчлэгдэнэ (35 хуудас; `confirm()`/`message()`/`notification()` нь дуудлагын кодоор). Form-д харагдах prop байхгүй тул зөвхөн жишээнүүдтэй
- [x] Хайлт (⌘K)
- [x] Монгол/Англи: docs-ийн хүрээ (header, sidebar, хайлт, TOC, товчнууд), хуудасны тайлбар, нийтлэг гарчгууд, гарын авлагын 3 хуудас
- [ ] Компонент хуудсуудын тайлбар текстийг Монгол руу орчуулах (одоогоор англиар)
- [x] Deploy тохиргоо: `apps/docs/vercel.json`, `apps/docs/netlify.toml` (Root/Base directory = `apps/docs`)
- [ ] Vercel/Netlify дээр сайтаа үүсгэж холбох (эзэмшигч өөрөө хийнэ)

### 1.0 — төлөвлөсөн бүх зүйл дууссан үед

**Зарчим: үлдсэн хувилбар = 0.6.0 → (0.6.x patch) → 1.0.0.** 0.7-г нээхгүй. 0.6.0 npm-д хараахан гараагүй тул deprecation-уудыг түүнд нэмж, deprecation-ий хугацааг тусдаа минор хувилбаргүйгээр 0.6.x дотор өнгөрөөнө. 1.0.0 бол цорын ганц breaking хувилбар.

#### ✅ 0.6.0-д нэмэх: API нэгтгэл (breaking биш)

**Нэршлийн зарчим (хэрэглэгчийн шийдвэр, 2026-12-08): хамгийн олон хүний хэрэглэдэг нэрийг сонгоно.** HTML болон MUI, antd, Mantine, Radix, Chakra v3 нь `disabled`, `loading`, `required`, `readOnly`, `open`, `checked` гэж бичдэг. `is` угтвартай нэрийг зөвхөн HeroUI/React Aria хэрэглэдэг. Тиймээс **boolean prop `is`-ээр эхлэхгүй**. Үл хамаарах зүйл: функц (`isDateUnavailable`).

Хуучин нэр 0.6.x-д ажилласаар байна: JSDoc `@deprecated` (IDE дээр зураастай харагдана), dev горимд prop тус бүр нэг удаа `console.warn` (`utils/deprecate.ts`, production-д гарахгүй). Docs-ийн хүснэгт, playground-д зөвхөн шинэ нэр харагдана. Тест: хуучин нэр `test/deprecations.test.tsx`-ээс өөр газар хэрэглэгдвэл тест унана.

| Хуучин (deprecated)                                                      | Шинэ                                                    |
| ------------------------------------------------------------------------ | ------------------------------------------------------- |
| `isDisabled`, `isRequired`, `isReadOnly`, `isInvalid`                    | `disabled`, `required`, `readOnly`, `invalid`           |
| `isLoading`, `isClearable`, `isOpen`                                     | `loading`, `clearable`, `open`                          |
| Switch `isSelected`, `defaultSelected`                                   | `checked`, `defaultChecked`                             |
| `isCompact`, `isStriped`, `isBordered`, `isClosable`, `isVisible` и т.м. | `compact`, `striped`, `bordered`, `closable`, `visible` |
| Select, Checkbox `error`, `helperText`, `errorText`                      | `invalid`, `description`, `errorMessage`                |
| message() `rounded`                                                      | `radius`                                                |
| `size="small/medium/large/xlarge"`                                       | `sm/md/lg/xl`                                           |
| Item-ийн `isDisabled` (Dropdown, Tree, Steps, options)                   | `disabled`                                              |

Түр зардал: alias-ууд компонент бүрт +0.1–0.4 kB, бүх сан +0.65 kB (brotli). size-limit төсвийг яг төдийхнөөр нэмсэн, 1.0-д буцааж бууруулна.

**✅ Variant-ын утгууд (2026-12-09):** `bordered` → `outlined` бүх компонентод, талбаруудад (Input, Textarea, NumberInput, DatePicker) `flat` → `filled`, Select `standard`/`ghost` → `underlined`/`borderless`, Radio `soft`/`outline-filled` → `light`/`solid` (бараг ижил харагддаг байсан). Харагдах байдал өөрчлөгдөөгүй. Button, Chip зэргийн `flat` хэвээр: олонхийн нэр байхгүй (antd `filled`, Mantine `light`, Chakra `subtle`, Radix `soft`). Хуучин утгуудын жагсаалт `utils/renames.ts`-д; компонент бүр зөвхөн өөрийн хүснэгтийг импортолдог тул tree-shake хэвээр, docs generator мөн уншдаг.

#### 0.6.x: бодит хэрэглээ (зөвхөн patch)

- [ ] Бодит апп-д (жишээ нь өөрийн нэг төсөл, эсвэл `examples/` дээр dashboard + form хуудас) бүх компонентыг ашиглаж, олдсон алдааг patch-аар засах
- [ ] Docs deploy хийгдсэн, компонент хуудсуудын текст Монгол руу орчуулагдсан
- [ ] Deprecation warning-гүйгээр examples болон docs ажилладаг (тест: warning гарвал CI унана)

#### 1.0.0: тогтворжуулах (цорын ганц breaking)

- [ ] Deprecated бүх нэр, утгыг хасах (dev warning-ийн util-ыг хамт), size-limit төсвийг буцааж бууруулах
- [ ] Нийтийн API-г түгжих: `exports`-ийн жагсаалт, export хийсэн төрлүүд, CSS хувьсагчийн нэр (`--sb-*`) баримтжуулсан
- [ ] Migration guide (docs хуудас): 0.x → 1.0, хуучин → шинэ нэрийн хүснэгт
- [ ] semver амлалт: 1.x дотор breaking хийхгүй, deprecation дор хаяж нэг минор хугацаатай
- Танилцуулах (landing) хуудас 1.0-ийн дараа

## 4. Компонент бүрийн “Done” шалгуур

Автомат шалгалт: `test/done-criteria.test.tsx` (ref + axe, 33 компонент), `test/ssr.test.tsx` (node орчинд `renderToString`, 39 тохиолдол), e2e `theme.spec.ts` (light/dark axe + contrast).

- [x] Зөвхөн семантик токен, light + dark зөв (ганц үл хамаарах: Switch-ийн thumb санаатайгаар цагаан)
- [x] `classNames` бүх компонентод; `variant / color / size / radius` утга учиртай газар бүрт
- [x] Keyboard, axe 0 зөрчил, `prefers-reduced-motion` (base.css-д бүх компонентод нэг дүрэм, spinner эргэсээр)
- [x] `forwardRef` DOM элемент рендерлэдэг бүх компонентод (Popover/Dropdown/Tooltip нь trigger-ээ ороодог тул хамаарахгүй, Table generic), SSR аюулгүй, controlled + uncontrolled
- [x] Unit + e2e тест, docs хуудас; playground 35 компонентод
- [x] size-limit төсөвт багтсан

## 5. Хэмжих үзүүлэлт

| Үзүүлэлт                      | 0.3.81  | 0.4.0       |
| ----------------------------- | ------- | ----------- |
| `{ Button }` ганцаар (brotli) | 20.6 kB | **4.87 kB** |
| Бүхэл сан (brotli)            | 29.3 kB | 30.5 kB     |
| Dark mode                     | ✗       | ✓           |
| Unit тест                     | 0       | 106         |
| Browser (Playwright) тест     | 0       | 24          |
| Lint warning                  | ~720    | 0           |

## 6. Эрсдэл

- **Breaking change** (токен нэр, preflight, `confirm` Promise) → 0.x минор хувилбарт, CHANGELOG-д тодорхой бичих.
- **CSS auto-inject + tree-shake** → Алхам 4-ийг PoC-оор эхлүүлж батлах.
- **Хэт их ажил нэг дор** → алхам бүр жижиг, commit бүр тусдаа.

## Дараагийн алхам

1. ✅ Prop нэр нэгтгэл (`is`-гүй нэрс), variant-ын утгууд (`outlined/filled/underlined`).
2. **v0.6.0 гаргах:** CHANGELOG шалгах, `npm run release`.
3. Docs-ийг Vercel/Netlify дээр холбох, компонент хуудсуудыг Монгол руу орчуулах.
4. 0.6.x: бодит апп-д шалгах, patch-ууд.
5. **1.0.0:** deprecated-ийг хасах, migration guide.
