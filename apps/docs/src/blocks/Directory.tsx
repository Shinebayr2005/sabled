import { useState } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Button } from "sabled";

function Members({ mn }: { mn: boolean }) {
  const [team, setTeam] = useState("Design");
  const { data, isError } = useQuery({
    queryKey: ["members", team],
    queryFn: async () => (team === "Design" ? ["Ada", "Sara"] : ["Lin", "Sam"]),
    staleTime: 60000,
  });
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button onClick={() => setTeam(team === "Design" ? "Engineering" : "Design")}>
        {mn ? "Баг солих" : "Switch team"}
      </Button>
      <output>
        {mn ? (team === "Design" ? "Дизайн" : "Инженер") : team} ·{" "}
        {isError ? (mn ? "Алдаа" : "Error") : (data?.join(", ") ?? "…")}
      </output>
    </div>
  );
}

export default function Directory({ mn = false }: { mn?: boolean }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Members mn={mn} />
    </QueryClientProvider>
  );
}
