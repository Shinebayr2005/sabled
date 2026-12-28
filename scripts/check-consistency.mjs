import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Frozen v1 names. New state pairs use on<Field>Change.
const callbacks = {
  expandedKeys: "onExpandedChange",
  checkedKeys: "onCheckedChange",
  selectedKeys: "onSelectionChange",
  "Tabs.selectedKey": "onSelectionChange",
  sortDescriptor: "onSortChange",
  "Calendar.value": "onChange",
  "Slider.value": "onChange",
  "Pagination.page": "onChange",
  "Steps.current": "onChange",
  "Switch.checked": "onValueChange",
  "Upload.fileList": "onChange",
  "Drawer.size": "onResize",
};
// Initial configuration without a controlled prop in v1.
const initialOnly = new Set([
  "DataTable.sortDescriptor",
  "Calendar.month",
  "DatePicker.month",
  "Editable.editing",
  "FormBuilder.values",
  "SplitterPanel.size",
  "TreeSelect.expandedKeys",
]);

const props = JSON.parse(readFileSync("apps/docs/src/generated/props.json", "utf8"));
let pairs = 0;
for (const [component, entries] of Object.entries(props)) {
  const types = new Map(entries.map(({ name, type }) => [name, type]));
  for (const [name, type] of types) {
    const path = component + "." + name;
    if (name === "variant") assert.match(type, /^"[^"]+"( \| "[^"]+")*$/, path);
    if (name === "size" && type.includes('"')) assert.match(type, /"sm"|"md"|"lg"/, path);
    if (/^on[A-Z].*Change$/.test(name)) assert.match(type, /=>/, path);
    if (!/^default[A-Z]/.test(name)) continue;
    const suffix = name.slice(7);
    const field = suffix[0].toLowerCase() + suffix.slice(1);
    const key = component + "." + field;
    if (!types.has(field) && initialOnly.delete(key)) continue;
    assert.equal(types.get(field), type, path + " must match " + key);
    const callback = callbacks[key] ?? callbacks[field] ?? "on" + suffix + "Change";
    assert.match(types.get(callback) ?? "", /\([^)]*:\s*.+\) =>/, key + " needs " + callback);
    pairs++;
  }
}
// Every component with an uncontrolled value (defaultValue) also takes
// onValueChange, the name agents and the other form components use. Controlled
// building blocks such as FilterBar keep a required onChange only.
for (const [component, entries] of Object.entries(props)) {
  const names = new Set(entries.map(({ name }) => name));
  if (names.has("defaultValue"))
    assert(names.has("onValueChange"), component + " needs onValueChange");
}
assert.equal(initialOnly.size, 0, "Review obsolete initial-only exceptions");
console.log(Object.keys(props).length, "prop tables,", pairs, "controlled pairs checked");
