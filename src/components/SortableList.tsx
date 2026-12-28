import { closestCenter, DndContext, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ReactNode } from 'react';
import { t } from '../locales';
import { Icon } from './Icon';

/** Reorder by dragging the handle, or with Space and the arrow keys. */
export function SortableList<T extends { id: string; name: string }>({ items, onReorder, children }: {
  items: T[];
  onReorder: (items: T[]) => void;
  children: (item: T, index: number) => ReactNode;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(TouchSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const index = (id: unknown) => items.findIndex((item) => item.id === id);
  const at = (id: unknown) => ({ name: items[index(id)]?.name ?? '', n: index(id) + 1 });
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={{
        screenReaderInstructions: { draggable: t('sort.instructions') },
        announcements: {
          onDragStart: ({ active }) => t('sort.start', { name: at(active.id).name }),
          onDragOver: ({ active, over }) => (over ? t('sort.over', { name: at(active.id).name, n: at(over.id).n }) : undefined),
          onDragEnd: ({ active, over }) => (over ? t('sort.over', { name: at(active.id).name, n: at(over.id).n }) : undefined),
          onDragCancel: () => t('sort.cancel'),
        },
      }}
      onDragEnd={({ active, over }) => {
        if (over && active.id !== over.id) onReorder(arrayMove(items, index(active.id), index(over.id)));
      }}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ul>
          {items.map((item, i) => (
            <Row key={item.id} id={item.id} name={item.name}>
              {children(item, i)}
            </Row>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function Row({ id, name, children }: { id: string; name: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`flex items-center border-b border-line bg-bg ${isDragging ? 'relative z-10 rounded-12 shadow-float' : ''}`}
    >
      <div className="flex min-w-0 flex-1 items-center">{children}</div>
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        aria-label={t('sort.handle', { name })}
        className="grid size-11 flex-none cursor-grab touch-none place-items-center text-line-strong"
      >
        <Icon name="grip" />
      </button>
    </li>
  );
}
