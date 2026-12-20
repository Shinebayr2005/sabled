import { Accordion, AccordionItem } from "sabled";

export default function Faq() {
  return (
    <Accordion selectionMode="multiple">
      {["Shipping", "Returns", "Payments"].map((title) => (
        <AccordionItem key={title} id={title.toLowerCase()} title={title}>
          {title} answer.
        </AccordionItem>
      ))}
    </Accordion>
  );
}
