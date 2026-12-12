import { useState } from "react";
import { Banner, Button } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const BannerDocs = () => {
  const [shown, setShown] = useState(true);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Бүх сайтад зориулсан бүтэн өргөнтэй тууз: шинэ хувилбар, тасалдал, хямдрал.
                Navbar-ын дээр байрлуулна; `sticky` нь харагдах хэсэгт байлгана.
              </>
            }
          >
            A full-width strip for the whole site: releases, outages, sales. Put it above the
            Navbar; `sticky` keeps it in view.
          </Tx>
        </p>
        <Example
          playground="Banner"
          className="w-full p-0"
          code={`<Banner title="v2 is here" action={<a href="/blog">Read more →</a>} onClose={hide}>\n  Faster builds and a new theme editor.\n</Banner>`}
        >
          {(previewProps) => (
            <>
              <div className="flex w-full flex-col gap-3 p-4">
                {shown ? (
                  <Banner
                    title="v2 is here"
                    action={<a href="#banner">Read more →</a>}
                    onClose={() => setShown(false)}
                    className="rounded-lg"
                    {...previewProps}
                  >
                    Faster builds and a new theme editor.
                  </Banner>
                ) : (
                  <Button
                    size="sm"
                    variant="flat"
                    onClick={() => setShown(true)}
                    className="self-start"
                  >
                    Show again
                  </Button>
                )}
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="Colours">
        <Example className="w-full" code={`<Banner variant="flat" color="warning">…</Banner>`}>
          <div className="flex w-full flex-col gap-2">
            <Banner color="danger" title="Outage" className="rounded-lg">
              Payments are delayed. We're on it.
            </Banner>
            <Banner variant="flat" color="warning" className="rounded-lg">
              Scheduled maintenance tonight 02:00–03:00.
            </Banner>
            <Banner variant="flat" color="success" className="rounded-lg">
              All systems normal.
            </Banner>
            <Banner
              variant="flat"
              color="default"
              action={<a href="#banner">Settings</a>}
              className="rounded-lg"
            >
              We use cookies only to keep you signed in.
            </Banner>
          </div>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Banner" />
      </Section>
    </div>
  );
};

export default BannerDocs;
