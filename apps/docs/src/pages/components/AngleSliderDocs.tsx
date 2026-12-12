import { useState } from "react";
import { AngleSlider } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const AngleSliderDocs = () => {
  const [a, setA] = useState(135);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>Дугуйг чирэх эсвэл сум товч ашиглана; Shift эсвэл Page Up/Down 15°-аар алхална.</>
            }
          >
            Drag around the dial or use the arrow keys; Shift or Page Up/Down step by 15°.
          </Tx>
        </p>
        <Example
          playground="AngleSlider"
          code={`const [angle, setAngle] = useState(135);

<AngleSlider aria-label="Gradient angle" value={angle} onValueChange={setAngle} />`}
        >
          {(previewProps) => (
            <>
              <div className="flex items-center gap-6">
                <AngleSlider
                  aria-label="Gradient angle"
                  value={a}
                  onValueChange={setA}
                  {...previewProps}
                />
                <div
                  className="h-20 w-36 rounded-xl"
                  style={{ background: `linear-gradient(${a}deg, #6366f1, #ec4899)` }}
                />
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="Steps, marks and colours">
        <Example code={`<AngleSlider step={45} marks={45} size={96} color="success" />`}>
          <div className="flex items-center gap-6">
            <AngleSlider aria-label="Heading" step={45} marks={45} size={96} color="success" />
            <AngleSlider aria-label="Rotation" marks={30} color="warning" defaultValue={90} />
            <AngleSlider
              aria-label="Small"
              size={56}
              showValue={false}
              color="danger"
              defaultValue={200}
            />
          </div>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="AngleSlider" />
      </Section>
    </div>
  );
};

export default AngleSliderDocs;
