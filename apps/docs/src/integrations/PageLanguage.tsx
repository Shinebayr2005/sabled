import { useEffect, useState } from "react";
import {
  DatePicker,
  NumberFormatter,
  Pagination,
  SegmentedControl,
  Select,
  TagsInput,
  setLocale,
} from "sabled";
import { mn } from "sabled/locales";

export default function PageLanguage() {
  const [language, setLanguage] = useState("mn");

  useEffect(() => {
    setLocale(language === "mn" ? mn : undefined);
    return () => setLocale(); // only this example speaks Mongolian
  }, [language]);

  return (
    <div className="flex max-w-md flex-col items-start gap-4">
      <SegmentedControl
        aria-label="Language"
        value={language}
        onValueChange={setLanguage}
        options={[
          { value: "mn", label: "Монгол" },
          { value: "en", label: "English" },
        ]}
      />
      <DatePicker aria-label="Date" />
      <Select aria-label="City" options={[]} searchable />
      <TagsInput aria-label="Tags" defaultValue={["React"]} />
      <Pagination total={10} defaultPage={3} />
      <NumberFormatter value={1250000} currency="MNT" />
    </div>
  );
}
