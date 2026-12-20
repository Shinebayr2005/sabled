import { useState } from "react";
import { Button, NumberInput } from "sabled";

export default function Quantity({ add }: { add: (quantity: number) => void }) {
  const [quantity, setQuantity] = useState<number | null>(1);
  return (
    <>
      <NumberInput label="Quantity" min={1} max={10} value={quantity} onValueChange={setQuantity} />
      <Button onClick={() => add(quantity ?? 1)}>Add to cart</Button>
    </>
  );
}
