import { useState } from "react";
import { Button, TagsInput } from "sabled";

export default function Tags({ save }: { save: (tags: string[]) => void }) {
  const [tags, setTags] = useState<string[]>([]);
  return (
    <>
      <TagsInput label="Tags" max={3} value={tags} onValueChange={setTags} />
      <Button onClick={() => save(tags)}>Save</Button>
    </>
  );
}
