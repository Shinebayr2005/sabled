import "../../styles/base.css";
import "../business/styles.css";
import React, { useState } from "react";
import { Select } from "../select";
export interface KanbanCard {
  id: string;
  column: string;
  title: string;
  description?: React.ReactNode;
  disabled?: boolean;
}
export interface KanbanProps {
  columns: readonly { key: string; title: string }[];
  cards: readonly KanbanCard[];
  onMove: (id: string, column: string) => void;
  className?: string;
  moveLabel?: string;
  renderCard?: (card: KanbanCard) => React.ReactNode;
}
export function Kanban({
  columns,
  cards,
  onMove,
  className,
  moveLabel = "Move",
  renderCard,
}: KanbanProps) {
  const [drag, setDrag] = useState<string>(),
    [over, setOver] = useState<string>();
  const [notice, setNotice] = useState("");
  const move = (card: KanbanCard, to: string) => {
    if (!card.disabled && card.column !== to) {
      onMove(card.id, to);
      setNotice(card.title + " → " + columns.find((c) => c.key === to)?.title);
    }
  };
  return (
    <div className={"sb sb-business-grid " + (className ?? "")}>
      {columns.map((col) => {
        const lane = cards.filter((x) => x.column === col.key);
        return (
          <section
            key={col.key}
            aria-label={col.title}
            className="sb-business-card sb-business-lane"
            data-over={over === col.key}
            onDragOver={(e) => {
              if (drag) {
                e.preventDefault();
                setOver(col.key);
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              const card = cards.find((x) => x.id === drag);
              if (card) move(card, col.key);
              setOver(undefined);
              setDrag(undefined);
            }}
          >
            <strong>
              {col.title} · {lane.length}
            </strong>
            {lane.map((card) => (
              <article
                key={card.id}
                className="sb-business-card"
                draggable={!card.disabled}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", card.id);
                  setDrag(card.id);
                }}
                onDragEnd={() => {
                  setDrag(undefined);
                  setOver(undefined);
                }}
              >
                {renderCard ? (
                  renderCard(card)
                ) : (
                  <>
                    <strong>{card.title}</strong>
                    {card.description}
                  </>
                )}
                <Select
                  size="sm"
                  disabled={card.disabled}
                  label={moveLabel + " " + card.title}
                  value={col.key}
                  options={columns.map((c) => ({ value: c.key, label: c.title }))}
                  onChange={(v) => move(card, String(v))}
                />
              </article>
            ))}
          </section>
        );
      })}
      <span role="status" className="sr-only">
        {notice}
      </span>
    </div>
  );
}
