import { cx, merge } from "../../utils/cx";
import "../../styles/base.css";
import "../business/styles.css";
import React, { useState } from "react";
import { Select } from "../select";
import { t, useWords } from "../../utils/locale";
export interface KanbanCard {
  id: string;
  column: string;
  title: string;
  description?: React.ReactNode;
  disabled?: boolean;
}
export interface KanbanProps {
  classNames?: Partial<Record<"base" | "column" | "card", string>>;
  styles?: Partial<Record<"base" | "column" | "card", React.CSSProperties>>;

  columns: readonly { key: string; title: string }[];
  cards: readonly KanbanCard[];
  onMove: (id: string, column: string) => void;
  className?: string;
  moveLabel?: string;
  renderCard?: (card: KanbanCard) => React.ReactNode;
}
export function Kanban({
  classNames,
  styles,
  columns,
  cards,
  onMove,
  className,
  moveLabel = t("Move"),
  renderCard,
}: KanbanProps) {
  useWords();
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
    <div
      className={merge(cx("sb sb-business-grid " + (className ?? "")), classNames?.base)}
      style={styles?.base}
    >
      {columns.map((col) => {
        const lane = cards.filter((x) => x.column === col.key);
        return (
          <section
            key={col.key}
            aria-label={col.title}
            className={cx("sb-business-card sb-business-lane", classNames?.column)}
            style={styles?.column}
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
                className={cx("sb-business-card", classNames?.card)}
                style={styles?.card}
                data-dragging={drag === card.id || undefined}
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
