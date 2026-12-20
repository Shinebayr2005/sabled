import { useState } from "react";
import { Pagination } from "sabled";

export default function Pages() {
  const [page, setPage] = useState(1);
  return (
    <>
      <Pagination total={5} page={page} onChange={setPage} showControls />
      <p>Page {page} of 5</p>
    </>
  );
}
