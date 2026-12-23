import { CodeBlock, Section } from "../components/DocComponents";
import { useTx } from "../i18n";

function Problem({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="mb-2 font-semibold text-ink">{q}</h3>
      <div className="space-y-2 text-ink-muted">{children}</div>
    </div>
  );
}

export default function Troubleshooting() {
  const tx = useTx();
  return (
    <div>
      <Section title="Styles">
        <Problem
          q={tx(
            "My page's CSS changes how a component looks",
            "Хуудасны CSS компонентын харагдах байдлыг өөрчилж байна",
          )}
        >
          <p>
            {tx(
              "sabled styles sit in cascade layers. CSS outside any layer, such as Bootstrap or antd's reset.css, outranks every layer whatever its specificity. Load that CSS into a layer named first:",
              "sabled-ийн загвар cascade layer дотор байна. Bootstrap, antd reset.css зэрэг layer-гүй CSS нь specificity-ээс үл хамааран бүх layer-ээс давна. Тэр CSS-ийг эхэнд нэрлэсэн layer-т ачаална:",
            )}
          </p>
          <CodeBlock
            code={`@layer legacy, theme, base, components, utilities;
@import "bootstrap/dist/css/bootstrap.css" layer(legacy);`}
          />
        </Problem>
        <Problem
          q={tx(
            "Components render without styles under a Content Security Policy",
            "Content Security Policy дор компонент загваргүй харагдана",
          )}
        >
          <p>
            {tx(
              'The injected style sheets need a nonce. Add <meta property="csp-nonce" nonce="…"> (Vite writes it when you set html.cspNonce), or import sabled/styles.css once and the components inject nothing.',
              'Автоматаар нэмдэг style sheet-д nonce хэрэгтэй. <meta property="csp-nonce" nonce="…"> нэмнэ (Vite-д html.cspNonce тохируулахад бичигдэнэ), эсвэл sabled/styles.css-ийг нэг удаа импортлоход компонентууд юу ч нэмэхгүй.',
            )}
          </p>
        </Problem>
        <Problem q={tx("The CSS loads twice in Next.js", "Next.js-д CSS хоёр удаа ачаалагдана")}>
          <p>
            {tx(
              "The App Router already loads each component's styles. Remove an old import of sabled/styles.css from your layout.",
              "App Router компонент бүрийн загварыг өөрөө ачаална. Layout дахь хуучин sabled/styles.css импортыг хасна.",
            )}
          </p>
        </Problem>
        <Problem q={tx("My className has no effect", "Миний className нөлөөлөхгүй байна")}>
          <p>
            {tx(
              'className styles the outer element. Inner parts take classNames, keyed by slot: classNames={{ trigger: "…" }}. The slot names are listed in each component\'s props table.',
              'className нь гадна элементэд үйлчилнэ. Дотоод хэсгүүд classNames-аар, slot-оор нь: classNames={{ trigger: "…" }}. Slot-ын нэрс компонент бүрийн props хүснэгтэд бий.',
            )}
          </p>
          <p>
            {tx(
              'A utility that sets the same property as one sabled puts on the element, such as rounded-full against the default rounded-md, ties with it when your own Tailwind build also generates that class, and Tailwind\'s class order picks the winner. Use the prop for what it covers (radius="full", size, color), or mark the utility important: rounded-full!.',
              'sabled-ийн элементэд тавьдаг класстай ижил property-г тохируулдаг utility (жишээ нь анхдагч rounded-md-ийн эсрэг rounded-full) нь таны Tailwind тэр классыг бас үүсгэсэн үед тэнцэж, Tailwind-ийн классын дараалал ялагчийг сонгоно. Prop хамардаг зүйлд prop-ийг ашиглана (radius="full", size, color), эсвэл utility-г important болгоно: rounded-full!.',
            )}
          </p>
        </Problem>
      </Section>
      <Section title="Theme">
        <Problem q={tx("Dark mode does not switch", "Бараан горим солигдохгүй байна")}>
          <p>
            {tx(
              'Call setTheme({ mode: "dark" }), or set data-theme="dark" on the root element when you use a downloaded theme file. Use ThemeToggle for a ready-made switch.',
              'setTheme({ mode: "dark" }) дуудна, эсвэл татаж авсан theme файл ашиглаж байгаа бол root элементэд data-theme="dark" тавина. Бэлэн товчлуурт ThemeToggle ашиглана.',
            )}
          </p>
        </Problem>
      </Section>
      <Section title="Behaviour">
        <Problem
          q={tx(
            "onChange gives me an event, I wanted the value",
            "onChange event өгч байна, надад утга хэрэгтэй",
          )}
        >
          <p>
            {tx(
              "Use onValueChange: it receives the value itself (a string, number, boolean or Date). onChange keeps the native event where the element has one.",
              "onValueChange ашиглана: утгыг шууд (string, number, boolean, Date) өгнө. onChange нь элементийн өөрийн event-ийг хадгална.",
            )}
          </p>
        </Problem>
        <Problem
          q={tx(
            "A controlled input does not change when I type",
            "Удирдлагатай input бичихэд өөрчлөгдөхгүй байна",
          )}
        >
          <p>
            {tx(
              "Passing value makes the component controlled: update your state in onValueChange. To let it keep its own state, pass defaultValue instead.",
              "value дамжуулбал компонент таны state-ээр удирдагдана: onValueChange дотор state-ээ шинэчилнэ. Өөрөө state-ээ хадгалуулах бол defaultValue дамжуулна.",
            )}
          </p>
        </Problem>
        <Problem
          q={tx("Animations are missing on one computer", "Нэг компьютер дээр хөдөлгөөн алга")}
        >
          <p>
            {tx(
              "That system asks for reduced motion, and sabled respects it: panels and dialogs appear without movement. This is intended.",
              "Тэр систем хөдөлгөөн багасгахыг хүссэн тул sabled дагаж, самбар, цонхыг хөдөлгөөнгүй харуулна. Энэ нь зориуд хийсэн.",
            )}
          </p>
        </Problem>
        <Problem q={tx("Dates are off by one day", "Огноо нэг өдрөөр зөрж байна")}>
          <p>
            {tx(
              "Pickers return a local Date at midnight. toISOString() converts it to UTC, which can move it to the day before. Send the date as text instead:",
              "Picker нь орон нутгийн шөнө дундын Date буцаана. toISOString() үүнийг UTC болгож өмнөх өдөр рүү шилжүүлж болно. Огноог текстээр илгээнэ:",
            )}
          </p>
          <CodeBlock
            code={`const day = (d: Date) =>
  \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, "0")}-\${String(d.getDate()).padStart(2, "0")}\`;`}
          />
        </Problem>
      </Section>
      <Section title="Still stuck">
        <p className="text-ink-muted">
          {tx(
            "Run npx sabled info --json and include its output when you open an issue on GitHub.",
            "npx sabled info --json ажиллуулаад GitHub-д issue нээхдээ гаралтыг нь хавсаргана.",
          )}
        </p>
      </Section>
    </div>
  );
}
