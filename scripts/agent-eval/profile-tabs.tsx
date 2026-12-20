import { Tab, Tabs } from "sabled";

export default function Account() {
  return (
    <Tabs aria-label="Account">
      {["Profile", "Billing", "Security"].map((name) => (
        <Tab key={name} id={name.toLowerCase()} title={name}>
          <h2>{name} settings</h2>
        </Tab>
      ))}
    </Tabs>
  );
}
