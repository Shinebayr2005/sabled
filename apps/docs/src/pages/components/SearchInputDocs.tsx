import { useState } from "react";
import { SearchInput } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const SearchInputDocs = () => {
  const [q, setQ] = useState("");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Enter <code>onSearch</code> ажиллуулна; цэвэрлэх товч хоосон string-тэй ажиллуулна.
              </>
            }
          >
            Enter runs <code>onSearch</code>; the clear button runs it with an empty string.
          </Tx>
        </p>
        <Example
          playground="SearchInput"
          className="flex w-full max-w-sm flex-col gap-2"
          code={`<SearchInput aria-label="Search docs" onSearch={setQuery} />`}
        >
          {(previewProps) => (
            <>
              <SearchInput aria-label="Search docs" onSearch={setQ} {...previewProps} />
              <span className="text-sm text-ink-muted">Last search: {q || "–"}</span>
            </>
          )}
        </Example>
      </Section>
      <Section title="Button, shortcut and loading">
        <Example
          className="flex w-full max-w-sm flex-col gap-3"
          code={`<SearchInput searchButton="Search" variant="outlined" />
<SearchInput shortcut="/" />
<SearchInput loading defaultValue="react" />`}
        >
          <SearchInput aria-label="Search users" searchButton="Search" variant="outlined" />
          <SearchInput aria-label="Quick search" shortcut="/" />
          <SearchInput aria-label="Searching" loading defaultValue="react" />
        </Example>
      </Section>
      <Section title="API Reference">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx mn={<>Input-ийн бүх prop-ыг мөн авна.</>}>Also takes every Input prop.</Tx>
        </p>
        <PropTable of="SearchInput" />
      </Section>
    </div>
  );
};

export default SearchInputDocs;
