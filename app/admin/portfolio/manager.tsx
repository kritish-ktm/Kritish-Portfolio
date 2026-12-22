"use client";
import {
  useActionState,
  useId,
  useTransition,
  useState,
  useRef,
  useEffect,
} from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { imageUrl, type Project, type Appearance } from "../../projects";
import { projectAction, designAction, removeProject, reorder } from "./actions";
function ProjectForm({ item }: { item?: Project }) {
  const ref = useRef<HTMLFormElement>(null);
  const [msg, submit, pending] = useActionState(
    async (prev: string, form: FormData) => {
      const status = await projectAction(prev, form);
      if (status === "Saved." && !item) ref.current?.reset();
      return status;
    },
    "",
  );
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <form
      ref={ref}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        start(() => submit(data));
      }}
    >
      <fieldset disabled={busy || pending}>
        <input type="hidden" name="id" value={item?.id ?? ""} />
        <label>
          Title
          <input
            required
            maxLength={90}
            name="title"
            defaultValue={item?.title}
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            rows={4}
            defaultValue={item?.description}
          />
        </label>
        <label>
          Category
          <input name="category" defaultValue={item?.category} />
        </label>
        <label>
          Tools, separated by commas
          <input name="tools" defaultValue={item?.tools.join(", ")} />
        </label>
        <label>
          Live link
          <input type="url" name="live_url" defaultValue={item?.live_url} />
        </label>
        <label>
          GitHub link
          <input type="url" name="github_url" defaultValue={item?.github_url} />
        </label>
        {item?.screenshot && (
          <img
            width="220"
            src={imageUrl(item.screenshot)}
            alt="Current screenshot"
          />
        )}
        <label>
          First screen (JPEG, PNG or WebP up to 4 MB)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            name="image"
            onChange={(e) =>
              e.target.setCustomValidity(
                (e.target.files?.[0]?.size ?? 0) > 4000000
                  ? "Maximum size is 4 MB"
                  : "",
              )
            }
          />
        </label>
        <label>
          <input
            name="featured"
            type="checkbox"
            defaultChecked={item?.featured}
          />{" "}
          Featured
        </label>
        <label>
          <input
            name="published"
            type="checkbox"
            defaultChecked={item?.published}
          />{" "}
          Published
        </label>
        <button>Save project</button>{" "}
        {item && (
          <button
            type="button"
            onClick={() => {
              if (confirm("Delete " + item.title + " and its screenshot?"))
                start(async () => setError(await removeProject(item.id)));
            }}
          >
            Delete
          </button>
        )}
      </fieldset>
      <output>{busy || pending ? "Saving…" : error || msg}</output>
    </form>
  );
}
function Row({ item }: { item: Project }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: item.id });
  return (
    <div
      ref={setNodeRef}
      className="projectRow"
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <button
        type="button"
        aria-label={"Move " + item.title}
        {...attributes}
        {...listeners}
      >
        ⠿
      </button>
      <details>
        <summary>
          {item.title} · {item.published ? "Published" : "Draft"}
          {item.featured ? " · Featured" : ""}
        </summary>
        <ProjectForm item={item} />
      </details>
    </div>
  );
}
export default function Manager({
  items,
  design,
}: {
  items: Project[];
  design: Appearance;
}) {
  const [message, save, pending] = useActionState(designAction, "");
  const [list, setList] = useState(items);
  useEffect(() => setList(items), [items]);
  const [status, setStatus] = useState("");
  const [busy, start] = useTransition();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  return (
    <>
      <details>
        <summary>Layout and headings</summary>
        <form action={save}>
          <label>
            Layout{" "}
            <select name="layout" defaultValue={design.layout}>
              <option value="grid">Grid</option>
              <option value="list">List</option>
            </select>
          </label>
          <label>
            Columns
            <input
              type="number"
              min={1}
              max={4}
              name="columns"
              defaultValue={design.columns}
            />
          </label>
          <label>
            Accent
            <input type="color" name="accent" defaultValue={design.accent} />
          </label>
          <label>
            Featured heading
            <input required name="featured" defaultValue={design.featured} />
          </label>
          <label>
            Projects heading
            <input required name="heading" defaultValue={design.heading} />
          </label>
          <button disabled={pending}>Save layout</button>
          <output>{message}</output>
        </form>
      </details>
      <details>
        <summary>+ Add project</summary>
        <ProjectForm />
      </details>
      <p>
        Drag the handle or press Space, use the arrow keys and press Space
        again. Featured projects appear first.
      </p>
      <output>{busy ? "Saving order…" : status}</output>
      <DndContext
        id={useId()}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          if (!over || active.id === over.id || busy) return;
          const next = arrayMove(
            list,
            list.findIndex((i) => i.id === active.id),
            list.findIndex((i) => i.id === over.id),
          );
          setList(next);
          start(async () => {
            const result = await reorder(next.map((i) => i.id));
            if (result !== "Saved.") setList(items);
            setStatus(result);
          });
        }}
      >
        <SortableContext items={list} strategy={verticalListSortingStrategy}>
          {list.map((item) => (
            <Row key={item.id} item={item} />
          ))}
        </SortableContext>
      </DndContext>
    </>
  );
}
