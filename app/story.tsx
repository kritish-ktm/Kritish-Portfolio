"use client";
import { dateLabel } from "./blog-model";
export default function Story({
  title,
  cover,
  html,
  date,
}: {
  title: string;
  cover: string | null;
  html: string;
  date: string | null;
}) {
  return (
    <article
      className="story"
      onContextMenu={(e) => {
        if (e.target instanceof HTMLImageElement) e.preventDefault();
      }}
      onDragStart={(e) => {
        if (e.target instanceof HTMLImageElement) e.preventDefault();
      }}
    >
      <time dateTime={date ?? undefined}>{dateLabel(date)}</time>
      <h1>{title}</h1>
      {cover && <img src={cover} alt="" draggable={false} />}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
