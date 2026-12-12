import { useRef, useState } from "react";
import { Button, SignaturePad, type SignaturePadHandle } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const Demo = () => {
  const pad = useRef<SignaturePadHandle>(null);
  const [img, setImg] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SignaturePad ref={pad} onChange={setImg} />
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          color="primary"
          disabled={!img}
          onClick={() => setImg(pad.current?.toDataURL() ?? null)}
        >
          Save
        </Button>
        {img && <img src={img} alt="Saved signature" className="h-10 rounded border border-line" />}
      </div>
    </div>
  );
};

const SignaturePadDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Хулгана, үзэг эсвэл хуруугаар зурна; зураас нь зөөлрүүлэгдэж, өндөр нягтралтай дэлгэц
              дээр тод харагдана. Keyboard болон screen reader хэрэглэгч <em>Type instead</em>{" "}
              сонгож болох ба нэр гар бичмэлийн фонтоор зурагдана.{" "}
              <code>ref.current.toDataURL()</code>-ээр экспортолно.
            </>
          }
        >
          Draw with a mouse, pen or finger; strokes are smoothed and sharp on high-density screens.
          Keyboard and screen-reader users can choose <em>Type instead</em> and the name is drawn in
          a handwriting font. Export with <code>ref.current.toDataURL()</code>.
        </Tx>
      </p>
      <Example
        playground="SignaturePad"
        className="w-full"
        code={`<SignaturePad ref={pad} onChange={setImage} />`}
      >
        <Demo />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="SignaturePad" />
    </Section>
  </div>
);

export default SignaturePadDocs;
