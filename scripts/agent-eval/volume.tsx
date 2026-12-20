import { useState } from "react";
import { Slider } from "sabled";

export default function Volume() {
  const [volume, setVolume] = useState(50);
  return (
    <>
      <Slider
        label="Volume"
        min={0}
        max={100}
        value={volume}
        onChange={(value) => {
          if (typeof value === "number") setVolume(value);
        }}
      />
      <span>Volume: {volume}%</span>
    </>
  );
}
