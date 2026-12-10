import { useEffect, useRef, useState } from 'react';
import type { DragEvent, MouseEvent as ReactMouseEvent } from 'react';
import { Tooltip } from '../../components/Controls';
import { formatBytes } from '../../lib/format';
import { Exercise, PlaygroundPage } from './Index';

function HoverMenu() {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<string | null>(null);
  return (
    <Exercise id="hover-menu" title="Hover menu">
      <div
        className="hover-menu"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
        }}
      >
        <button type="button" className="button" aria-haspopup="menu" aria-expanded={open} aria-controls={open ? 'reports-menu' : undefined}>
          Reports
        </button>
        {open ? (
          <ul id="reports-menu" className="hover-menu-list" role="menu" aria-label="Reports">
            {['Sales by month', 'Stock levels', 'Late orders'].map((item) => (
              <li key={item} role="none">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setChoice(item);
                    setOpen(false);
                  }}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <p className="result">{choice ? `Opened report: ${choice}` : 'No report opened'}</p>
    </Exercise>
  );
}

const CONTEXT_ACTIONS = ['Rename', 'Duplicate', 'Archive'];

function ContextMenu() {
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [action, setAction] = useState<string | null>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!menu) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
      if (event instanceof PointerEvent && menuRef.current?.contains(event.target as Node)) return;
      setMenu(null);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [menu]);

  const onContextMenu = (event: ReactMouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    const box = event.currentTarget.getBoundingClientRect();
    setMenu({ x: event.clientX - box.left, y: event.clientY - box.top });
  };

  return (
    <Exercise id="context-menu" title="Context menu">
      <div className="context-area" data-testid="context-area" onContextMenu={onContextMenu}>
        Right-click the file "quarterly-plan.txt"
        {menu ? (
          <ul ref={menuRef} className="context-menu" role="menu" aria-label="File actions" style={{ left: menu.x, top: menu.y }}>
            {CONTEXT_ACTIONS.map((item) => (
              <li key={item} role="none">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAction(item);
                    setMenu(null);
                  }}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <p className="result">{action ? `Last action: ${action}` : 'No action chosen'}</p>
    </Exercise>
  );
}

function EditableLabel() {
  const [label, setLabel] = useState('Spring catalog');
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft !== null && draft.trim() !== '') setLabel(draft.trim());
    setDraft(null);
  };

  return (
    <Exercise id="double-click" title="Double-click to edit">
      <p>Double-click the name to rename it. Enter saves, Escape cancels.</p>
      {draft === null ? (
        <span className="editable-label" data-testid="project-name" title="Double-click to rename" onDoubleClick={() => setDraft(label)}>
          {label}
        </span>
      ) : (
        <input
          type="text"
          aria-label="Project name"
          autoFocus
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commit();
            else if (event.key === 'Escape') setDraft(null);
          }}
        />
      )}
    </Exercise>
  );
}

function DrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [strokes, setStrokes] = useState(0);
  const [points, setPoints] = useState(0);

  const position = (event: ReactMouseEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const onMouseDown = (event: ReactMouseEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) return;
    const context = canvasRef.current?.getContext('2d');
    if (!context) return;
    const { x, y } = position(event);
    drawing.current = true;
    context.strokeStyle = '#1d4ed8';
    context.lineWidth = 3;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(x, y);
    setStrokes((value) => value + 1);
  };

  const onMouseMove = (event: ReactMouseEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const context = canvasRef.current?.getContext('2d');
    if (!context) return;
    const { x, y } = position(event);
    context.lineTo(x, y);
    context.stroke();
    setPoints((value) => value + 1);
  };

  const stop = () => {
    drawing.current = false;
  };

  const clear = () => {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    setStrokes(0);
    setPoints(0);
  };

  return (
    <Exercise id="canvas" title="Drawing canvas">
      <p>Press the mouse button, move and release to draw a line.</p>
      <canvas
        ref={canvasRef}
        className="drawing-canvas"
        width={480}
        height={200}
        role="img"
        aria-label="Drawing canvas"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={stop}
        onMouseLeave={stop}
      />
      <div className="button-row">
        <button type="button" className="button" onClick={clear}>
          Clear drawing
        </button>
      </div>
      <p className="result">
        Strokes: {strokes}, points: {points}
      </p>
    </Exercise>
  );
}

function FileDropZone() {
  const [over, setOver] = useState(false);
  const [files, setFiles] = useState<Array<{ name: string; size: number }>>([]);

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setOver(false);
    setFiles(Array.from(event.dataTransfer.files, (file) => ({ name: file.name, size: file.size })));
  };

  return (
    <Exercise id="file-drop" title="Drop files from outside">
      <div
        className={over ? 'drop-zone is-over' : 'drop-zone'}
        data-testid="external-drop-zone"
        onDragEnter={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        Drag files from your computer and drop them here
      </div>
      {files.length === 0 ? (
        <p className="result">No files dropped</p>
      ) : (
        <ul aria-label="Dropped files">
          {files.map((file) => (
            <li key={file.name}>
              {file.name} ({formatBytes(file.size)})
            </li>
          ))}
        </ul>
      )}
    </Exercise>
  );
}

export function MousePage() {
  return (
    <PlaygroundPage title="Mouse practice" intro="Things that need more than a plain click.">
      <HoverMenu />
      <Exercise id="tooltip" title="Tooltip on hover and focus">
        <Tooltip id="shipping-tooltip" text="Orders placed before 2 PM ship the same day">
          {(describedBy) => (
            <button type="button" className="button" aria-describedby={describedBy}>
              Shipping info
            </button>
          )}
        </Tooltip>
      </Exercise>
      <ContextMenu />
      <EditableLabel />
      <DrawingCanvas />
      <FileDropZone />
    </PlaygroundPage>
  );
}
