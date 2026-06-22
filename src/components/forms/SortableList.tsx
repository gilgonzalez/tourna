"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { cn } from "@/lib/ui/cn";
import { actionButtonClassName } from "./styles";

type SortableEntity = {
  id: string;
};

type SortableListProps<TItem extends SortableEntity> = {
  items: TItem[];
  onReorder: (items: TItem[]) => void;
  renderItem: (item: TItem, index: number) => React.ReactNode;
  getItemLabel?: (item: TItem, index: number) => React.ReactNode;
  className?: string;
};

type SortableCardProps = {
  id: string;
  children: React.ReactNode;
  label?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
};

function SortableCard(props: SortableCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        "surface-card rounded-[24px] p-4",
        isDragging && "opacity-70 ring-2 ring-[var(--ring)]",
        props.className,
      )}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          aria-label={typeof props.label === "string" ? props.label : "Reorder item"}
          className={cn(actionButtonClassName, "h-10 w-10 shrink-0 px-0")}
          {...attributes}
          {...listeners}
        >
          ⋮⋮
        </button>
        <div className="min-w-0 flex-1">{props.children}</div>
        {props.actions ? <div className="shrink-0">{props.actions}</div> : null}
      </div>
    </div>
  );
}

export default function SortableList<TItem extends SortableEntity>(props: SortableListProps<TItem>) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = props.items.findIndex((item) => item.id === active.id);
    const newIndex = props.items.findIndex((item) => item.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    props.onReorder(arrayMove(props.items, oldIndex, newIndex));
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={props.items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
        <div className={cn("space-y-3", props.className)}>
          {props.items.map((item, index) => (
            <SortableCard
              key={item.id}
              id={item.id}
              label={props.getItemLabel?.(item, index)}
              className="sport-grid"
            >
              {props.renderItem(item, index)}
            </SortableCard>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
