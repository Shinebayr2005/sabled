// Bilingual prompts and reference solutions. Keep prompts outside the lookup data.
const cases = [
  [
    "Select",
    "Choose several cities",
    "Олон хот сонгох",
    '<S.Select multiple searchable label={label} options={[{value:"a",label:"Paris"},{value:"b",label:"Tokyo"}]} onValueChange={v=>set(String(v))}/>',
  ],
  [
    "Switch",
    "Enable notifications",
    "Мэдэгдэл идэвхжүүлэх",
    "<S.Switch onValueChange={v=>set(String(v))}>{label}</S.Switch>",
  ],
  [
    "Confirm",
    "Confirm deletion",
    "Устгахыг батлах",
    "<S.Button onClick={async()=>set(String(await S.confirm({title:label})))}>{label}</S.Button>",
  ],
  [
    "Input",
    "Validate email",
    "Имэйл шалгах",
    '<S.Input label={label} value={value} onValueChange={set} invalid={!!value&&!value.includes("@")} errorMessage={value&&!value.includes("@")?"Invalid":undefined}/>',
  ],
  [
    "DataTable",
    "Edit a customer",
    "Харилцагч засах",
    '<S.DataTable aria-label={label} columns={[{key:"name",title:label,render:()=> <S.Input aria-label={label} value={value} onValueChange={set}/>}]} loadPage={async()=>({rows:[{id:"1",name:"Ada"}],total:1})}/>',
  ],
  [
    "Dropdown",
    "Open actions",
    "Үйлдэл нээх",
    '<S.Dropdown items={[{key:"edit",label:"Edit"}]} onAction={set}><S.Button>{label}</S.Button></S.Dropdown>',
  ],
  [
    "LineChart",
    "Show sales",
    "Борлуулалт харуулах",
    '<S.LineChart aria-label={label} labels={["Jan","Feb"]} series={[{name:label,values:[1,2]}]}/>',
  ],
  [
    "CheckboxGroup",
    "Filter results",
    "Үр дүн шүүх",
    '<S.CheckboxGroup options={["A","B"]} label={label} onValueChange={v=>set(v.join(","))}/>',
  ],
  [
    "Modal",
    "Show details",
    "Дэлгэрэнгүй харах",
    '<><S.Button onClick={()=>set("open")}>{label}</S.Button><S.Modal title={label} open={value==="open"} onClose={()=>set("")}>Details</S.Modal></>',
  ],
  [
    "RadioGroup",
    "Pick a plan",
    "Багц сонгох",
    '<S.RadioGroup label={label} options={[{value:"a",label:"A"},{value:"b",label:"B"}]} onValueChange={v=>set(String(v))}/>',
  ],
];

export const solutions = {};
export const scenarios = [];
for (const [kind, en, mn, jsx] of cases) {
  for (const lang of ["en", "mn"]) {
    const label = lang === "en" ? en : mn;
    const name = "Skill" + kind + lang;
    scenarios.push({ kind, name, label, lang });
    solutions[name] = `import * as S from "sabled";
import {useState} from "react";
export default function Demo(){
const [value,set]=useState("");
const label=${JSON.stringify(label)};
return <main lang="${lang}">{${jsx}}<output data-result="">{value}</output></main>;
}`;
  }
}
