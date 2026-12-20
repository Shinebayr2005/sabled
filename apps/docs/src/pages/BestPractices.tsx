import { CodeBlock, Section } from "../components/DocComponents";
import { useTx } from "../i18n";

export default function BestPractices() {
  const tx = useTx();
  const li = (en: string, mn: string) => <li>{tx(en, mn)}</li>;
  return (
    <div>
      <Section title="Accessibility">
        <ul className="list-disc list-inside space-y-2 text-ink-muted">
          {li(
            "Give every field a visible label. When the design has no room, pass aria-label so screen readers still name it.",
            "Талбар бүрт харагдах label өгнө. Зай байхгүй бол aria-label дамжуулж дэлгэц уншигчид нэрийг нь хэлүүлнэ.",
          )}
          {li(
            'Name icon-only buttons with aria-label, and name repeated row actions after their row: "Edit Ada", not "Edit".',
            'Зөвхөн дүрстэй товчийг aria-label-аар нэрлэнэ. Мөр бүрийн үйлдлийг мөрөөр нь нэрлэнэ: "Edit" биш "Edit Ada".',
          )}
          {li(
            "Put the reason for an error in errorMessage and set invalid. The message is linked to the field and read out with it.",
            "Алдааны шалтгааныг errorMessage-д бичээд invalid тавина. Мессеж нь талбартай холбогдож хамт уншигдана.",
          )}
          {li(
            "Check each screen with the keyboard only. Each component page lists its keys.",
            "Дэлгэц бүрийг зөвхөн гараар шалгана. Компонент бүрийн хуудсанд товчлуурууд нь бий.",
          )}
        </ul>
      </Section>
      <Section title="Forms">
        <ul className="list-disc list-inside space-y-2 text-ink-muted">
          {li(
            "Validate when the user submits, then again as they fix each field. Errors that appear while someone is still typing are noise.",
            "Илгээх үед шалгаад, дараа нь засах явцад нь дахин шалгана. Бичиж байх үед гарч ирэх алдаа саад болно.",
          )}
          {li(
            "Keep the submit button enabled and say what is missing. A disabled button does not explain why.",
            "Илгээх товчийг идэвхтэй үлдээж юу дутууг хэлнэ. Идэвхгүй товч шалтгаанаа тайлбарлахгүй.",
          )}
          {li(
            "Use loading on the button while a request runs, so it cannot be sent twice.",
            "Хүсэлт явж байх үед товчинд loading тавьж давхар илгээхээс сэргийлнэ.",
          )}
          {li(
            "Give fields a name so the values reach a plain <form> submit and FormData.",
            "Талбарт name өгвөл утга нь энгийн <form> илгээлт, FormData-д орно.",
          )}
        </ul>
      </Section>
      <Section title="Feedback">
        <ul className="list-disc list-inside space-y-2 text-ink-muted">
          {li(
            'message for a short result ("Saved"), notification for something the user may act on later, Alert for a state that stays on the page.',
            'Богино үр дүнд message ("Хадгаллаа"), дараа нь хариу үйлдэл шаардаж болох зүйлд notification, хуудсан дээр үлдэх төлөвт Alert.',
          )}
          {li(
            "Ask before deleting with confirm() or Popconfirm, and name what will be deleted in the question.",
            "Устгахаас өмнө confirm() эсвэл Popconfirm-оор асууж, юуг устгахыг асуултдаа нэрлэнэ.",
          )}
        </ul>
        <CodeBlock
          code={`if (await confirm({ type: "danger", title: \`Delete \${name}?\`, confirmText: "Delete" })) {
  await remove(id);
  message.success("Deleted");
}`}
        />
      </Section>
      <Section title="Performance">
        <ul className="list-disc list-inside space-y-2 text-ink-muted">
          {li(
            'Import from "sabled" as usual: each component brings only its own code and styles, so unused ones add nothing.',
            '"sabled"-ээс ердийнхөөрөө импортлоно: компонент бүр зөвхөн өөрийн код, загварыг авчирдаг тул ашиглаагүй нь нэмэгдэхгүй.',
          )}
          {li(
            "For long lists use VirtualList or DataTable with pagination instead of rendering thousands of rows.",
            "Урт жагсаалтад мянга мянган мөр зурахын оронд VirtualList эсвэл хуудаслалттай DataTable ашиглана.",
          )}
          {li(
            "Keep columns and options arrays stable (outside the component or in useMemo) so tables and selects do not redo work on every render.",
            "columns, options массивыг тогтвортой байлгана (компонентын гадна эсвэл useMemo-д), ингэвэл хүснэгт, select дахин дахин ажиллахгүй.",
          )}
        </ul>
      </Section>
      <Section title="Theming">
        <ul className="list-disc list-inside space-y-2 text-ink-muted">
          {li(
            "Change colours, radius and density through setTheme or a downloaded theme file, not by overriding component classes. Theme values reach every component at once.",
            "Өнгө, булан, нягтыг компонентын class дарахын оронд setTheme эсвэл татаж авсан theme файлаар өөрчилнө. Theme утга бүх компонентод нэг дор хүрнэ.",
          )}
          {li(
            'Use color="danger" only for destructive actions, so it keeps its meaning.',
            'color="danger"-ийг зөвхөн устгах мэт үйлдэлд ашиглаж утгыг нь хадгална.',
          )}
        </ul>
      </Section>
    </div>
  );
}
