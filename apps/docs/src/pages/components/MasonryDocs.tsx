import { Masonry } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const heights = [180, 120, 240, 150, 200, 110, 260, 140, 190, 130, 220, 160];
const hues = ["#4f46e5", "#be185d", "#0f766e", "#b45309", "#6d28d9", "#0369a1"];

const MasonryDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Card бүр хамгийн богино багана руу орно. CSS columns-оос ялгаатай нь унших болон Tab
              дараалал таны дарааллаар зүүнээс баруун тийш хэвээр. Баганууд container-ийн өргөнийг
              дагана.
            </>
          }
        >
          Each card goes to the shortest column. Unlike CSS columns, reading and Tab order stay
          left-to-right in your order. Columns follow the container width.
        </Tx>
      </p>
      <Example
        playground="Masonry"
        className="w-full"
        code={`<Masonry columns={{ 0: 1, 480: 2, 768: 3 }} gap={12}>\n  {cards}\n</Masonry>`}
      >
        {(previewProps) => (
          <>
            <Masonry
              className="w-full"
              columns={{ 0: 1, 400: 2, 640: 3 }}
              gap={12}
              {...previewProps}
            >
              {heights.map((h, i) => (
                <div
                  key={i}
                  className="flex items-end rounded-xl p-3 text-sm font-semibold text-[#fff]"
                  style={{ height: h, background: hues[i % hues.length] }}
                >
                  {i + 1}
                </div>
              ))}
            </Masonry>
          </>
        )}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Masonry" />
    </Section>
  </div>
);

export default MasonryDocs;
