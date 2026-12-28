import { CodeBlock, Example, Section } from "../components/DocComponents";
import { useTx } from "../i18n";
import PageLanguage from "../integrations/PageLanguage";
import pageLanguageCode from "../integrations/PageLanguage.tsx?raw";

export default function Languages() {
  const tx = useTx();
  return (
    <>
      <p>
        {tx(
          "Sabled writes some texts itself: “Next page”, “No data”, the names screen readers say for icon buttons, and what a form asks for. One call puts them all in your language, and dates and numbers with them. There is no provider.",
          "Sabled зарим текстийг өөрөө бичдэг: “Next page”, “No data”, дүрстэй товчны screen reader-ийн уншдаг нэр, форм юу шаардаж байгаа гэх мэт. Нэг дуудлага бүгдийг, мөн огноо, тоог таны хэл рүү шилжүүлнэ. Provider хэрэггүй.",
        )}
      </p>
      <Section title="Mongolian">
        <Example code={pageLanguageCode}>
          <PageLanguage />
        </Example>
        <p>
          {tx(
            "In an app with one language call it once, next to the root. In Next.js put the call in a file that starts with “use client” and import that file in the layout.",
            "Нэг хэлтэй аппад root-ийн хажууд нэг удаа дуудна. Next.js-д “use client”-ээр эхэлсэн файлд дуудаад, тэр файлаа layout-д импортолно.",
          )}
        </p>
        <CodeBlock
          code={`import { setLocale } from "sabled";
import { mn } from "sabled/locales";

setLocale(mn);`}
        />
      </Section>
      <Section title="Another language">
        <p>
          {tx(
            "Write the texts by their English original; TypeScript lists them all. {1}, {2} stand for values and may change places. What you leave out stays English. A locale or label prop on a component still wins.",
            "Текстээ англи эхээр нь бичнэ; TypeScript бүгдийг жагсаана. {1}, {2} нь утгын байр бөгөөд байраа сольж болно. Орхисон нь англиараа үлдэнэ. Компонентын өөрийн locale, label prop ялна.",
          )}
        </p>
        <CodeBlock
          code={`import { setLocale, type Locale } from "sabled";

const de: Locale = {
  code: "de",
  words: {
    "Next page": "Nächste Seite",
    "Page {1} of {2}": "Seite {1} von {2}",
  },
};

setLocale(de);`}
        />
        <p>
          {tx(
            "The language belongs to the whole page. A server that answers in several languages at once shares it between requests, so there set it in the browser.",
            "Хэл бүх хуудсанд үйлчилнэ. Нэгэн зэрэг хэд хэдэн хэлээр хариулдаг сервер дээр хүсэлтүүд хэлээ хуваалцах тул тэнд browser дээр тохируулна.",
          )}
        </p>
      </Section>
    </>
  );
}
