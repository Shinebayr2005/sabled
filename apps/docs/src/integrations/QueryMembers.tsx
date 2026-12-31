import { useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Alert, Button, Select, Switch, Table, message } from "sabled";

interface Member {
  id: string;
  name: string;
  active: boolean;
}

// A pretend server with latency. Replace these three functions with fetch calls.
const db: Record<string, Member[]> = {
  design: [
    { id: "1", name: "Ada", active: true },
    { id: "2", name: "Sara", active: false },
  ],
  engineering: [
    { id: "3", name: "Lin", active: true },
    { id: "4", name: "Sam", active: true },
  ],
  ops: [{ id: "5", name: "Noor", active: false }],
};
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let opsFailures = 1; // the first Ops request fails, to show the retry
const api = {
  teams: async () => {
    await wait(400);
    return [
      { value: "design", label: "Design" },
      { value: "engineering", label: "Engineering" },
      { value: "ops", label: "Ops" },
    ];
  },
  members: async (team: string) => {
    await wait(300);
    if (team === "ops" && opsFailures-- > 0) throw Error("Server error");
    return db[team].map((m) => ({ ...m }));
  },
  // Sam's account is locked, so turning it off fails and the switch rolls back
  setActive: async (team: string, id: string, active: boolean) => {
    await wait(300);
    if (id === "4") throw Error("Locked account");
    db[team] = db[team].map((m) => (m.id === id ? { ...m, active } : m));
  },
};

function Members() {
  const client = useQueryClient();
  const [team, setTeam] = useState("design");
  const teams = useQuery({ queryKey: ["teams"], queryFn: api.teams });
  const members = useQuery({
    queryKey: ["members", team],
    queryFn: () => api.members(team),
    retry: false,
  });
  const toggle = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      api.setActive(team, id, active),
    // show the change at once, keep the old list to roll back to
    onMutate: async ({ id, active }) => {
      const key = ["members", team];
      await client.cancelQueries({ queryKey: key });
      const before = client.getQueryData<Member[]>(key);
      client.setQueryData<Member[]>(key, (list) =>
        list?.map((m) => (m.id === id ? { ...m, active } : m)),
      );
      return { before, key };
    },
    onError: (error, _vars, context) => {
      if (context) client.setQueryData(context.key, context.before);
      message.error(`Not saved: ${error.message}`);
    },
    onSettled: (_data, _error, _vars, context) =>
      context && client.invalidateQueries({ queryKey: context.key }),
  });

  return (
    <div className="grid gap-3">
      <Select
        label="Team"
        className="max-w-xs"
        loading={teams.isPending}
        options={teams.data ?? []}
        value={team}
        onValueChange={(value) => setTeam(String(value))}
      />
      {members.isError ? (
        <Alert
          color="danger"
          title="Could not load members"
          description={members.error.message}
          action={
            <Button size="sm" onClick={() => members.refetch()}>
              Retry
            </Button>
          }
        />
      ) : (
        <Table
          aria-label="Team members"
          loading={members.isPending}
          data={members.data ?? []}
          rowKey="id"
          columns={[
            { key: "name", title: "Name" },
            {
              key: "active",
              title: "Active",
              render: (row: Member) => (
                <Switch
                  aria-label={`${row.name} active`}
                  checked={row.active}
                  onValueChange={(active) => toggle.mutate({ id: row.id, active })}
                />
              ),
            },
          ]}
        />
      )}
    </div>
  );
}

export default function QueryMembers() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Members />
    </QueryClientProvider>
  );
}
