import { Button } from "sabled";
import Interactive from "../../Interactive";

export default async function ThemePage({ params }) {
  const { color } = await params;
  return (
    <main style={{ "--color-primary": color === "green" ? "#15803d" : "#006fee" }}>
      <div style={{ display: "flex" }}>
        <Button color="primary">Primary</Button>
      </div>
      <Interactive />
    </main>
  );
}
