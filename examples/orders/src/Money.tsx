import { NumberFormatter } from "sabled";

/** Tögrög, without the möngö nobody uses. */
export default function Money({ value }: { value: number | null }) {
  return <NumberFormatter value={value} currency="MNT" locale="mn" decimals={0} />;
}
