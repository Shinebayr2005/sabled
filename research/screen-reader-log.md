# Screen reader шалгалтын жагсаалт ба тэмдэглэл (0.9.25)

Автомат шалгалт (axe WCAG 2.2 AA, `keyboard-map.spec.ts`, `wcag22.spec.ts`) screen reader яг юу уншихыг баталж чадахгүй. Энэ хэсгийг хэрэглэгч гараар шалгана. Claude жагсаалт ба тэмдэглэх загварыг бэлтгэсэн.

## Орчин

| Screen reader | Систем       | Browser | Эхлүүлэх                 |
| ------------- | ------------ | ------- | ------------------------ |
| NVDA 2025+    | Windows 11   | Firefox | Ctrl+Alt+N               |
| NVDA 2025+    | Windows 11   | Chrome  | Ctrl+Alt+N               |
| VoiceOver     | macOS        | Safari  | Cmd+F5                   |
| VoiceOver     | iOS (iPhone) | Safari  | Тохиргоо → Accessibility |

Хуудас: https://sabled.vercel.app/components/<id>. Компонент бүрт "Basic Usage" жишээг ашиглана.

## Компонент бүрт сонсох зүйл

Мөр бүрт: (1) нэр, (2) role, (3) төлөв (сонгогдсон, нээлттэй, идэвхгүй, буруу), (4) өөрчлөлт зарлагдах эсэх.

| #   | Компонент     | Хийх үйлдэл                     | Сонсох ёстой                                                  |
| --- | ------------- | ------------------------------- | ------------------------------------------------------------- |
| 1   | Button        | Tab                             | "Save, button"                                                |
| 2   | Input         | Tab, буруу утга оруулж Tab      | Label, "edit text", алдааны мессеж, "invalid entry"           |
| 3   | Select        | Tab, ↓, ↓, Enter                | "Team size, combo box, collapsed", сонголт бүр, сонгосон утга |
| 4   | Combobox      | Бичих, ↓                        | Илэрцийн тоо, тодруулсан сонголт                              |
| 5   | Checkbox      | Tab, Space                      | "checkbox, not checked" → "checked"                           |
| 6   | RadioGroup    | Tab, ↓                          | Бүлгийн нэр, "radio button, 2 of 3, checked"                  |
| 7   | Switch        | Tab, Space                      | "switch, off" → "on"                                          |
| 8   | Slider        | Tab, →                          | "slider", утга бүр                                            |
| 9   | Tabs          | Tab, →                          | "tab, 2 of 3, selected", tabpanel                             |
| 10  | Accordion     | Tab, Enter                      | "button, collapsed" → "expanded"                              |
| 11  | Modal         | Нээх, Tab, Escape               | "dialog", гарчиг; хаахад focus нээгч рүү буцна                |
| 12  | Drawer        | Нээх, Escape                    | "dialog", гарчиг                                              |
| 13  | Dropdown      | Enter, ↓, Escape                | "menu", "menu item 1 of 4"                                    |
| 14  | Tooltip       | Tab                             | Нээгчийн нэрийн дараа тайлбар уншина                          |
| 15  | Toast/message | Товч дарж мессеж гаргах         | Мессежийг focus хөдлөхгүйгээр уншина (live region)            |
| 16  | DatePicker    | Нээх, сумаар өдөр сонгох, Enter | "grid", өдөр бүрийн бүтэн огноо, сонгосон огноо               |
| 17  | DataTable     | Tab, сортлох товч, мөр сонгох   | Баганын гарчиг, "sorted ascending", "row selected"            |
| 18  | Pagination    | Tab                             | "navigation, pagination", "page 2", "current page"            |
| 19  | Form          | Хоосон илгээх                   | Эхний буруу талбар руу focus, алдааны мессеж                  |
| 20  | SortableList  | Бариул руу Tab, Space, ↓, Space | "picked up", "moved to position 2 of 5", "dropped"            |

## Автомат NVDA шалгалт (2026-12-24)

`.github/workflows/screen-reader.yml` GitHub-ын Windows машин дээр жинхэнэ NVDA-г (Guidepup-аар) асааж, дээрх 20 компонентын товчийг дарж, хэлсэн үгийг [run.mjs](../scripts/screen-reader/run.mjs)-ийн хүлээлттэй тулгана. Actions дээр гараар, эсвэл `screen-reader/...` branch push хийж ажиллуулна. Эхний ажиллуулалтад 63 алхмаас Chrome 55, Firefox 54 нь зөв байв. Засварын дараа хоёуланд 67-оос 67.

| Компонент                                               | NVDA юу хийж байсан                                           | Засвар                                                                   |
| ------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Toast/message, notification                             | Юу ч уншаагүй: live region текстийнхээ хамт гарч ирдэг байсан | Текстийг урьд нь байсан тусдаа live region-д бичнэ (`utils/announce.ts`) |
| DatePicker, Calendar, MonthPicker                       | Сум өдөр сольдоггүй, NVDA өөрөө авдаг байсан                  | Календарийн хүрээ `role="application"`                                   |
| DatePicker                                              | Сонгосны дараа хуучин огноог уншдаг                           | Шинэ огноог зарлана                                                      |
| SortableList                                            | Мөрийг огт өргөж, зөөж болдоггүй байсан                       | NVDA-ийн click-ийг таньж, зөөх үед шинэ `application` элемент focus авна |
| Combobox                                                | Нэр, төрлөө хэлэлгүй эхний сонголт руу үсэрдэг                | Focus-оор нээгдэхэд сонголтыг сум дарах хүртэл зарлахгүй                 |
| Input, Textarea, NumberInput, DatePicker, CheckboxGroup | "Company star"                                                | Одны CSS текстэд хоосон нэр өгсөн                                        |

Үлдсэн, засаагүй:

- Dropdown-ийг Escape-ээр хаахад NVDA заримдаа "expanded" гэж уншина. Энгийн HTML товч дээр ч Firefox-д давтагдсан тул Sabled-ийнх биш, NVDA-ийн хоцролт.
- Firefox хоосон `required` талбарыг `aria-invalid="false"` байсан ч "invalid entry" гэнэ.

## Автомат VoiceOver шалгалт (2026-12-30)

Мөн workflow нь macOS машин дээр жинхэнэ VoiceOver-ийг WebKit-тэй (Safari-ийн хөдөлгүүр) ажиллуулна: `gh workflow run screen-reader.yml -f reader=voiceover`. Сул машин олдохгүй бол `-f mac=macos-15-intel`, зарим компонентыг `-f only=select,form` гэж сонгоно. Эхний ажиллуулалтад 67 алхмаас 59 нь хүлээлттэй таарсан. Зөрсний ихэнх нь үгийн ялгаа ("unchecked", "not checked"), үлдсэн нь:

| Компонент  | VoiceOver юу хийж байсан                                                                   | Засвар                                                          |
| ---------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Table      | Эрэмбэлэхэд юу ч хэлдэггүй (`aria-sort` өөрчлөгдсөнийг уншдаггүй)                          | "Sorted by Name, ascending" гэж зарлана                         |
| Pagination | Хуудас солиход юу ч хэлдэггүй                                                              | "Page 2 of 5" гэж зарлана                                       |
| Tooltip    | Тайлбарыг хэлдэггүй: товчийг уншсаны дараа ирдэг байсан                                    | Гараар focus хийхэд шууд нээгдэнэ                               |
| message    | Алдааг 3 удаа уншдаг. 5 хувилбар харьцуулахад шалтгаан нь alert-ийн `aria-labelledby` байв | Алдааны мессежээс `aria-labelledby`, `aria-describedby`-г авсан |

Dropdown-ийг Enter-ээр нээхэд VoiceOver "You are currently in a menu" гээд эхний мөр дээр зогсоно, нэрийг нь дараагийн сумаар л хэлнэ.

## Дараагийн 22 компонент (2026-12-31)

Tree, TreeSelect, Cascader, CommandPalette, Transfer, Stepper, Carousel, SegmentedControl, ToggleGroup, TagsInput, Editable, CopyButton, Splitter, Upload, Popconfirm, ContextMenu, TimePicker, DateRangePicker, ColorPicker, Rating, PinInput, NumberInput. NVDA (Chrome, Firefox), VoiceOver (WebKit) гурваар.

| Компонент                                         | Юу буруу байсан                                                                  | Засвар                                                       |
| ------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| TimePicker                                        | Бүтээсэн багцад нээхэд хуудас унадаг (npm 0.9.50). Шахагч нэг хувьсагчийг эвдсэн | Нэрийг сольсон, `scripts/check-dist.mjs` багцыг шалгана      |
| TreeSelect, Cascader, TimePicker, DateRangePicker | VoiceOver утгын төгсгөлийг таслана: "Tokyo" → "To", "09:30" → "09"               | Төгсгөлд үл үзэгдэх зай нэмсэн                               |
| Carousel                                          | Слайд солиход чимээгүй, сүүлийн слайд дээр focus алга болдог                     | "2 of 2" гэж хэлнэ, focus нөгөө сум руу шилжинэ              |
| Transfer                                          | Зөөсний дараа чимээгүй, focus алга болдог                                        | "Moved Read to Selected" гэж хэлнэ, focus жагсаалтдаа үлдэнэ |
| Pagination                                        | Сүүлийн хуудас дээр focus алга болдог                                            | Focus одоогийн хуудасны дугаар руу шилжинэ                   |
| TagsInput                                         | Tag нэмэх, хасахад чимээгүй                                                      | "react added", "react removed" гэж хэлнэ                     |
| Stepper                                           | Алхмын нэрийг хэлдэггүй, Firefox-д өмнөх алхмыг уншдаг                           | "Step 2 of 2: Payment" гэж уншина                            |
| ContextMenu                                       | Firefox-д Shift+F10-аар нээгээд хаахад focus алга болдог                         | Focus нээсэн товч руугаа буцна                               |
| Splitter                                          | VoiceOver 31%-ийг 26% гэж хэлдэг                                                 | `aria-valuetext` нэмсэн                                      |

Мэдэгдэж байгаа, засаагүй зүйлс:

- Splitter: NVDA сумыг өөрөө авдаг тул эхлээд NVDA+Space дарж focus mode руу орно.
- PinInput: VoiceOver бүлгийн нэрийг ("Code") Tab-аар очиход хэлдэггүй, "Character 1 of 4" л гэнэ.
- Tooltip: Firefox + NVDA заримдаа тайлбарыг товчтой хамт уншихгүй өнгөрдөг.
- Carousel: NVDA focus шилжсэн сумыг эхлээд "unavailable" гэж хэлдэг.

**Энэ нь хүний шалгалтыг орлохгүй.** iOS-ийн VoiceOver огт шалгагдаагүй. Уншсан дараалал ойлгомжтой эсэх, илүүц үг төвөгтэй эсэхийг хүн л шүүнэ.

## Тэмдэглэл

Олдсон зөрүүг доор бичнэ. Засах шаардлагатай бол issue нээнэ.

| Огноо | Screen reader / browser | Компонент | Сонссон | Хүлээж байсан | Шийдвэр |
| ----- | ----------------------- | --------- | ------- | ------------- | ------- |
|       |                         |           |         |               |         |
