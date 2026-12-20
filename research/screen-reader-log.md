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

## Тэмдэглэл

Олдсон зөрүүг доор бичнэ. Засах шаардлагатай бол issue нээнэ.

| Огноо | Screen reader / browser | Компонент | Сонссон | Хүлээж байсан | Шийдвэр |
| ----- | ----------------------- | --------- | ------- | ------------- | ------- |
|       |                         |           |         |               |         |
