import { useEffect, useRef, useState } from 'react';
import type { DragEvent, FormEvent, PointerEvent as ReactPointerEvent } from 'react';
import { api, errorMessage } from '../api/client';
import type { Task, TaskColumn, User } from '../api/types';
import { useAuth } from '../auth';
import { LoadError } from '../components/Controls';
import { Grip } from '../components/Icons';
import { MenuButton } from '../components/MenuButton';
import type { MenuItem } from '../components/MenuButton';
import { useToast } from '../components/Toasts';
import { dueLabel, formatDate } from '../lib/format';
import { useLoad, useNow, useTitle } from '../lib/hooks';

const COLUMNS: Array<{ id: TaskColumn; label: string }> = [
  { id: 'todo', label: 'To do' },
  { id: 'doing', label: 'Doing' },
  { id: 'done', label: 'Done' },
];

function inColumn(tasks: Task[], column: TaskColumn): Task[] {
  return tasks.filter((task) => task.column === column).sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
}

/** Local copy of the move the server will make, so the board updates at once. */
function applyMove(tasks: Task[], id: string, column: TaskColumn, position: number): Task[] {
  const moving = tasks.find((task) => task.id === id);
  if (!moving) return tasks;
  const rest = tasks.filter((task) => task.id !== id);
  const result: Task[] = [];
  for (const { id: columnId } of COLUMNS) {
    const list = inColumn(rest, columnId);
    if (columnId === column) list.splice(Math.min(position, list.length), 0, { ...moving, column });
    list.forEach((task, index) => result.push({ ...task, position: index }));
  }
  return result;
}

/** Index where a card dropped at height `y` lands among the other cards. */
function dropIndex(list: HTMLElement, y: number, draggedId: string | null): number {
  const cards = Array.from(list.querySelectorAll<HTMLElement>('[data-task-id]')).filter(
    (card) => card.dataset.taskId !== draggedId,
  );
  let index = 0;
  for (const card of cards) {
    const rect = card.getBoundingClientRect();
    if (y > rect.top + rect.height / 2) index += 1;
  }
  return index;
}

function Board() {
  const toast = useToast();
  const now = useNow();
  const { session } = useAuth();
  const canSeeUsers = session?.user.role !== 'viewer';
  const loaded = useLoad('tasks', () => api.tasks());
  const users = useLoad(`users:${canSeeUsers}`, () => (canSeeUsers ? api.users() : Promise.resolve<User[]>([])));
  const [local, setLocal] = useState<Task[] | null>(null);
  const tasks = local ?? loaded.data ?? [];
  const userName = new Map((users.data ?? []).map((user) => [user.id, user.name]));

  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<TaskColumn | null>(null);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);

  const move = async (id: string, column: TaskColumn, position: number) => {
    setLocal(applyMove(tasks, id, column, position));
    try {
      setLocal(await api.reorderTask(id, column, position));
    } catch (caught) {
      toast.error(errorMessage(caught));
      setLocal(null);
      loaded.reload();
    }
  };

  /**
   * Optimistic update with rollback: the checkbox (and the card's column) change at once,
   * then the API call runs. If it fails (try localStorage `orderly.fail`), the board goes
   * back to how it was and an error toast says "Could not update task".
   */
  const setDone = async (task: Task, done: boolean) => {
    const before = tasks;
    const column: TaskColumn = done ? 'done' : 'todo';
    const position = inColumn(tasks, column).length;
    setLocal(applyMove(tasks, task.id, column, position));
    try {
      setLocal(await api.reorderTask(task.id, column, position));
    } catch {
      setLocal(before);
      toast.error('Could not update task');
    }
  };

  const onDragOver = (event: DragEvent<HTMLUListElement>, column: TaskColumn) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (over !== column) setOver(column);
  };

  const onDrop = (event: DragEvent<HTMLUListElement>, column: TaskColumn) => {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain');
    setOver(null);
    setDragging(null);
    if (!id || !tasks.some((task) => task.id === id)) return;
    void move(id, column, dropIndex(event.currentTarget, event.clientY, id));
  };

  const addTask = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (trimmed === '') {
      setTitleError('Enter a task title.');
      return;
    }
    try {
      await api.createTask({ title: trimmed, column: 'todo' });
      setTitle('');
      setTitleError(null);
      setAdding(false);
      setLocal(null);
      loaded.reload();
      toast.success('Task added');
    } catch (caught) {
      setTitleError(errorMessage(caught));
    }
  };

  if (loaded.error && !loaded.data) {
    return <LoadError message={`Tasks failed to load: ${errorMessage(loaded.error)}`} onRetry={loaded.reload} />;
  }
  if (!loaded.data) return <p className="muted">Loading tasks...</p>;

  return (
    <div className="board">
      {COLUMNS.map((column) => {
        const cards = inColumn(tasks, column.id);
        return (
          <section key={column.id} className="board-column" aria-labelledby={`column-${column.id}-title`}>
            <div className="board-column-header">
              <h2 id={`column-${column.id}-title`}>{column.label}</h2>
              <span className="board-count" data-testid={`column-count-${column.id}`}>
                {cards.length} {cards.length === 1 ? 'task' : 'tasks'}
              </span>
            </div>
            <ul
              className={over === column.id ? 'board-list is-over' : 'board-list'}
              aria-labelledby={`column-${column.id}-title`}
              onDragOver={(event) => onDragOver(event, column.id)}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(null);
              }}
              onDrop={(event) => onDrop(event, column.id)}
            >
              {cards.map((task, index) => {
                const items: MenuItem[] = [
                  ...COLUMNS.filter((target) => target.id !== column.id).map((target) => ({
                    label: target.label,
                    onSelect: () => void move(task.id, target.id, inColumn(tasks, target.id).length),
                  })),
                  { label: 'Move up', disabled: index === 0, onSelect: () => void move(task.id, column.id, index - 1) },
                  {
                    label: 'Move down',
                    disabled: index === cards.length - 1,
                    onSelect: () => void move(task.id, column.id, index + 1),
                  },
                ];
                const assignee = task.assigneeId ? userName.get(task.assigneeId) : undefined;
                return (
                  <li
                    key={task.id}
                    className={dragging === task.id ? 'task-card is-dragging' : 'task-card'}
                    data-task-id={task.id}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData('text/plain', task.id);
                      event.dataTransfer.effectAllowed = 'move';
                      setDragging(task.id);
                    }}
                    onDragEnd={() => {
                      setDragging(null);
                      setOver(null);
                    }}
                  >
                    <div className="task-title-row">
                      <input
                        type="checkbox"
                        className="task-done"
                        aria-label={`Done: ${task.title}`}
                        checked={task.column === 'done'}
                        onChange={(event) => void setDone(task, event.target.checked)}
                      />
                      <div className="task-title">{task.title}</div>
                    </div>
                    <div className="task-meta">
                      {assignee ? <span>{assignee}</span> : null}
                      {task.dueDate ? <span title={formatDate(task.dueDate)}>{dueLabel(task.dueDate, now)}</span> : null}
                    </div>
                    <MenuButton id={`task-menu-${task.id}`} label="Move to..." className="button button-small" items={items} />
                  </li>
                );
              })}
            </ul>
            {column.id === 'todo' ? (
              adding ? (
                <form className="add-task" onSubmit={addTask} noValidate aria-label="Add task">
                  <div className="field">
                    <label htmlFor="new-task-title">Task title</label>
                    <input
                      id="new-task-title"
                      type="text"
                      autoFocus
                      maxLength={200}
                      value={title}
                      aria-invalid={titleError ? true : undefined}
                      aria-describedby={titleError ? 'new-task-title-error' : undefined}
                      onChange={(event) => setTitle(event.target.value)}
                    />
                    {titleError ? (
                      <p id="new-task-title-error" className="field-error">
                        {titleError}
                      </p>
                    ) : null}
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="button button-primary">
                      Add
                    </button>
                    <button
                      type="button"
                      className="button"
                      onClick={() => {
                        setAdding(false);
                        setTitle('');
                        setTitleError(null);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button type="button" className="button" onClick={() => setAdding(true)}>
                  Add task
                </button>
              )
            ) : null}
          </section>
        );
      })}
    </div>
  );
}

const PRIORITY_ITEMS = [
  'Reply to supplier quotes',
  'Review overdue invoices',
  'Plan the spring catalog',
  'Update shipping rates',
  'Archive closed orders',
];

/**
 * A sortable list built on pointer events only: no `draggable`, no
 * dataTransfer. Tests must press, move and release the mouse themselves.
 */
function Priorities() {
  const [items, setItems] = useState(PRIORITY_ITEMS);
  const [dragging, setDragging] = useState<string | null>(null);
  const listRef = useRef<HTMLOListElement>(null);

  const onPointerDown = (event: ReactPointerEvent<HTMLLIElement>, item: string) => {
    if (event.button !== 0) return;
    event.preventDefault();
    setDragging(item);
  };

  // While a row is held, follow the pointer anywhere in the window.
  useEffect(() => {
    if (!dragging) return;
    const onMove = (event: PointerEvent) => {
      const list = listRef.current;
      if (!list) return;
      let index = 0;
      for (const row of Array.from(list.children) as HTMLElement[]) {
        if (row.dataset.item === dragging) continue;
        const rect = row.getBoundingClientRect();
        if (event.clientY > rect.top + rect.height / 2) index += 1;
      }
      setItems((previous) => {
        if (previous.indexOf(dragging) === index) return previous;
        const next = previous.filter((item) => item !== dragging);
        next.splice(index, 0, dragging);
        return next;
      });
    };
    const onUp = () => setDragging(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [dragging]);

  return (
    <section className="panel priorities" aria-labelledby="priorities-title">
      <h2 id="priorities-title">Priorities</h2>
      <p className="muted">Drag a row with the mouse to change the order. This list is not saved.</p>
      <ol ref={listRef} className="priority-list" aria-labelledby="priorities-title">
        {items.map((item) => (
          <li
            key={item}
            data-item={item}
            className={dragging === item ? 'priority-item is-dragging' : 'priority-item'}
            onPointerDown={(event) => onPointerDown(event, item)}
          >
            <Grip />
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TasksPage() {
  useTitle('Tasks');
  return (
    <>
      <div className="page-header">
        <h1>Tasks</h1>
      </div>
      <Board />
      <Priorities />
    </>
  );
}
