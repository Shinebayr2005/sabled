import { useState } from "react";
import { Button, Rating } from "sabled";

export default function Rate({ rate }: { rate: (stars: number) => void }) {
  const [stars, setStars] = useState(0);
  return (
    <>
      <Rating aria-label="Your rating" count={5} value={stars} onValueChange={setStars} />
      <Button disabled={stars === 0} onClick={() => rate(stars)}>
        Submit
      </Button>
    </>
  );
}
