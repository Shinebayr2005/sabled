import { Callout, CodeBlock, Section } from "../components/DocComponents";
import { useLang, useTx } from "../i18n";
import data from "../agent-eval.json";

const AGENTS: Record<string, string> = { claude: "Claude Code", codex: "Codex", cursor: "Cursor" };

export default function AiEval() {
  const tx = useTx();
  const mn = useLang() === "mn";
  const cell = "px-3 py-2";
  return (
    <div>
      <p>
        {tx(
          "We give coding agents real product tasks, then compile and click through what they write. The same 20 tasks run with the Sabled skill and without it, in English and Mongolian.",
          "Кодлогч агентуудад бодит бүтээгдэхүүний даалгавар өгөөд, бичсэн кодыг нь compile хийж, browser дээр дарж шалгадаг. Ижил 20 даалгаврыг Sabled skill-тэй болон skill-гүйгээр, англи, монгол хэлээр ажиллуулна.",
        )}
      </p>
      <Section title="What is measured">
        <ul className="list-disc list-inside space-y-2 text-ink-muted">
          <li>
            {tx(
              "Compiles: strict TypeScript, no any, no suppressed errors, imports only from react and sabled.",
              "Compile: хатуу TypeScript, any болон алдаа нуух тайлбаргүй, зөвхөн react, sabled-ээс импортлоно.",
            )}
          </li>
          <li>
            {tx(
              "Works: a browser test uses the component with the mouse and keyboard and checks what it sends, for example one save call with numeric IDs, or a date that stays on the picked day east of UTC.",
              "Ажиллана: browser тест компонентыг хулгана, гараар ашиглаж юу илгээснийг шалгана. Жишээ нь тоон ID-тай ганц хадгалах дуудлага, эсвэл UTC-ээс зүүн тийш ч сонгосон өдрөө хадгалах огноо.",
            )}
          </li>
          <li>
            {tx(
              "Invented API: type errors that name a prop, export or member Sabled does not have.",
              "Зохиосон API: Sabled-д байхгүй prop, export, гишүүнийг нэрлэсэн type алдааны тоо.",
            )}
          </li>
        </ul>
        <Callout title={tx("The graders are tested too", "Шалгагчийг ч мөн шалгадаг")} tone="tip">
          {tx(
            "On every commit CI runs each task's reference answer, which must pass, and known-wrong answers (a date sent through toISOString(), an export that can start twice, an FAQ that opens several panels, an import that does not exist), which must fail.",
            "Commit бүр дээр CI даалгавар бүрийн жишиг хариултыг ажиллуулж тэнцэх ёстой, мэдэгдэж буй буруу хариултуудыг (toISOString()-оор илгээсэн огноо, хоёр удаа эхэлж болох экспорт, олон хэсэг нээгддэг FAQ, байхгүй импорт) унах ёстойг шалгадаг.",
          )}
        </Callout>
      </Section>
      <Section title="Results">
        <div className="my-4 overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{tx("AI eval results", "AI eval-ийн үр дүн")}</caption>
            <thead className="bg-sunken text-ink">
              <tr>
                {[
                  tx("Agent", "Агент"),
                  tx("Skill", "Skill"),
                  tx("Prompt", "Хэл"),
                  "sabled",
                  tx("Compiles", "Compile"),
                  tx("Works", "Ажилласан"),
                  tx("Invented API", "Зохиосон API"),
                ].map((h) => (
                  <th key={h} scope="col" className={`${cell} font-semibold`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.runs.map((run) => (
                <tr
                  key={[run.agent, run.arm, run.language, run.sabled].join()}
                  className="border-t border-line"
                >
                  <td className={cell}>
                    {AGENTS[run.agent] ?? run.agent}
                    <div className="text-xs text-ink-muted">{run.agentVersion}</div>
                  </td>
                  <td className={cell}>
                    {run.arm === "none" ? tx("Without", "Үгүй") : tx("With", "Тийм")}
                  </td>
                  <td className={cell}>{run.language === "mn" ? "MN" : "EN"}</td>
                  <td className={cell}>{run.sabled}</td>
                  <td className={cell}>
                    {run.compiled}/{run.tasks}
                  </td>
                  <td className={cell}>
                    {run.passed}/{run.tasks}
                  </td>
                  <td className={cell}>{run.invented}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-ink-muted">
          {tx(
            "Rows show the Sabled version each run used. Each Claude Code row is one try per task, with no retries; Invented API counts type errors, not tasks. The 0.9.14 Codex rows are the first 3-task pilot. Codex and Cursor runs of all 20 tasks are added as they are measured.",
            "Мөр бүр тухайн ажиллуулалтын Sabled хувилбарыг харуулна. Claude Code-ийн мөр бүр даалгавар тус бүрийг нэг удаа, дахин оролдлогогүй ажиллуулсан; зохиосон API нь даалгавар биш type алдааны тоо. 0.9.14-ийн Codex мөрүүд нь 3 даалгавартай анхны pilot. Codex, Cursor-ийн 20 даалгаврын дүнг хэмжих тусам нэмнэ.",
          )}
        </p>
      </Section>
      <Section title="The tasks">
        <ol className="list-decimal list-inside space-y-2 text-ink-muted">
          {data.tasks.map((task) => (
            <li key={task.id}>{mn ? task.mn : task.en}</li>
          ))}
        </ol>
      </Section>
      <Section title="Run it yourself">
        <p>
          {tx(
            "From a clone of the repository, with the agent's CLI signed in. Answers are stored as data and only ever run inside a fresh browser page.",
            "Репозиторийн хуулбараас, агентын CLI-д нэвтэрсэн байхад ажиллуулна. Хариултыг өгөгдөл болгон хадгалж, зөвхөн шинэ browser хуудас дотор ажиллуулдаг.",
          )}
        </p>
        <CodeBlock
          code={`npm ci && npm run build
npm run bench:agent -- claude en all current   # or codex; mn; none for no skill
npm run grade:agent -- --latest
npm run report:agent                          # updates this table`}
        />
      </Section>
    </div>
  );
}
