import { MonthPicker, YearPicker } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const MonthPickerDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>Сум товч grid дотор шилжиж, Page Up / Page Down жилийг солино.</>}>
          Arrow keys move in the grid, Page Up / Page Down change the year.
        </Tx>
      </p>
      <Example
        playground="MonthPicker"
        className="w-full max-w-xs"
        code={`<MonthPicker label="Billing month" />`}
      >
        {(previewProps) => (
          <>
            <MonthPicker label="Billing month" {...previewProps} />
          </>
        )}
      </Example>
    </Section>
    <Section title="YearPicker">
      <Example
        className="w-full max-w-xs"
        code={`<YearPicker label="Graduation year" minValue={new Date(1990, 0)} maxValue={new Date()} />`}
      >
        <YearPicker
          label="Graduation year"
          minValue={new Date(1990, 0)}
          maxValue={new Date()}
          variant="outlined"
        />
      </Example>
    </Section>
    <Section title="Format">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>Загварын тэмдэгтүүд DatePicker-ийнхтэй ижил. Форм илгээх утга өөрчлөгдөхгүй.</>}>
          Patterns use the same tokens as DatePicker. The value a form posts doesn't change.
        </Tx>
      </p>
      <Example
        className="w-full max-w-xs"
        code={`<MonthPicker label="Тайлант сар" locale="mn" format="YYYY оны M сар" defaultValue={new Date()} />`}
      >
        <MonthPicker
          label="Тайлант сар"
          locale="mn"
          format="YYYY оны M сар"
          defaultValue={new Date(2026, 11, 1)}
        />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="MonthPicker" />
      <PropTable of="YearPicker" />
    </Section>
  </div>
);

export default MonthPickerDocs;
