import { Chip } from "sabled";
import { STATUS, type Status } from "./api";

export default function StatusChip({ status }: { status: Status }) {
  return (
    <Chip size="sm" variant="flat" color={STATUS[status].color}>
      {STATUS[status].label}
    </Chip>
  );
}
