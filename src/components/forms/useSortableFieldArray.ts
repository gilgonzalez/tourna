type SortableFieldArrayItem = {
  id: string;
};

export function reorderFieldArray<TItem extends SortableFieldArrayItem>(
  items: TItem[],
  move: (from: number, to: number) => void,
  nextItems: TItem[],
) {
  const nextIds = nextItems.map((item) => item.id);

  nextIds.forEach((id, nextIndex) => {
    const currentIndex = items.findIndex((item) => item.id === id);
    if (currentIndex !== nextIndex && currentIndex >= 0) {
      move(currentIndex, nextIndex);
    }
  });
}
