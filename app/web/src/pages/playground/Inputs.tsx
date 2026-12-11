import { useRef, useState } from 'react';
import type { ClipboardEvent, KeyboardEvent } from 'react';
import { Switch } from '../../components/Controls';
import { Modal } from '../../components/Modal';
import { COUNTRIES } from '../../lib/countries';
import { Exercise, PlaygroundPage } from './Index';

const TOPPINGS = ['Cheese', 'Mushrooms', 'Olives', 'Peppers'];
const SIZES = ['Small', 'Medium', 'Large'];
const COMMANDS = ['Go to customers', 'Go to orders', 'New order', 'Open tasks'];

function groupDigits(digits: string): string {
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

/**
 * A field that builds its value from key presses, the way many card fields
 * do. Setting the value in one step (fill) does nothing here: a test has to
 * press the keys one by one.
 */
function CardField() {
  const [digits, setDigits] = useState('');

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (/^\d$/.test(event.key)) {
      event.preventDefault();
      setDigits((value) => (value.length < 16 ? value + event.key : value));
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      setDigits((value) => value.slice(0, -1));
    } else if (event.key.length === 1) {
      // Any other printable key is ignored.
      event.preventDefault();
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '');
    setDigits((value) => (value + pasted).slice(0, 16));
  };

  return (
    <div className="field">
      <label htmlFor="card-number">Card number</label>
      <input
        id="card-number"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="0000 0000 0000 0000"
        aria-describedby="card-number-hint"
        value={groupDigits(digits)}
        // The value only changes through the key and paste handlers above.
        onChange={() => undefined}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
      />
      <p id="card-number-hint" className="field-hint">
        Formats as you type, in groups of four. {digits.length} of 16 digits entered.
      </p>
    </div>
  );
}

/**
 * A search box that only listens to keydown. Its results follow the key presses, so
 * `pressSequentially()` (one keydown per character) updates them and `fill()` (one input
 * event, no keys) does not.
 */
function KeySearch() {
  const [query, setQuery] = useState('');
  const [keys, setKeys] = useState(0);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    setKeys((count) => count + 1);
    // The key has not changed the value yet; read it once the browser has applied it.
    window.setTimeout(() => setQuery(input.value), 0);
  };

  const term = query.trim().toLowerCase();
  const matches = term === '' ? [] : COUNTRIES.filter((country) => country.name.toLowerCase().includes(term));

  return (
    <div className="field">
      <label htmlFor="key-search">Search as you type (keys only)</label>
      <input
        id="key-search"
        type="search"
        autoComplete="off"
        placeholder="Country name"
        aria-describedby="key-search-hint"
        aria-controls="key-search-results"
        onKeyDown={onKeyDown}
      />
      <p id="key-search-hint" className="field-hint">
        Results follow key presses only. Keys pressed: {keys}.
      </p>
      <p className="result">
        {term === '' ? 'No search yet' : `${matches.length} ${matches.length === 1 ? 'country matches' : 'countries match'} "${query.trim()}"`}
      </p>
      <ul id="key-search-results" className="plain-list key-search-results" aria-label="Country matches">
        {matches.map((country) => (
          <li key={country.code}>{country.name}</li>
        ))}
      </ul>
    </div>
  );
}

function RichText() {
  const editorRef = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState('');

  const format = (command: 'bold' | 'italic') => {
    editorRef.current?.focus();
    // execCommand is old but still the only built-in way to format a selection.
    document.execCommand(command);
    setHtml(editorRef.current?.innerHTML ?? '');
  };

  return (
    <div className="field">
      <span id="rich-text-label" className="label">
        Message
      </span>
      <div className="button-row" role="toolbar" aria-label="Formatting">
        <button type="button" className="button button-small" onMouseDown={(event) => event.preventDefault()} onClick={() => format('bold')}>
          Bold
        </button>
        <button type="button" className="button button-small" onMouseDown={(event) => event.preventDefault()} onClick={() => format('italic')}>
          Italic
        </button>
      </div>
      <div
        ref={editorRef}
        className="rich-text"
        role="textbox"
        aria-multiline="true"
        aria-labelledby="rich-text-label"
        contentEditable
        suppressContentEditableWarning
        onInput={(event) => setHtml(event.currentTarget.innerHTML)}
      />
      <p className="field-hint">
        HTML: <code data-testid="rich-text-html">{html}</code>
      </p>
    </div>
  );
}

function Shortcuts() {
  const [last, setLast] = useState('None');
  const [palette, setPalette] = useState(false);
  const [command, setCommand] = useState('');
  const [ran, setRan] = useState<string | null>(null);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (['Control', 'Shift', 'Alt', 'Meta', 'Tab'].includes(event.key)) return;
    const parts: string[] = [];
    if (event.ctrlKey) parts.push('Control');
    if (event.metaKey) parts.push('Meta');
    if (event.altKey) parts.push('Alt');
    if (event.shiftKey) parts.push('Shift');
    parts.push(event.key.length === 1 ? event.key.toUpperCase() : event.key);
    setLast(parts.join('+'));
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      setPalette(true);
    }
  };

  const matches = COMMANDS.filter((item) => item.toLowerCase().includes(command.trim().toLowerCase()));

  return (
    <>
      <div
        className="shortcut-area"
        role="group"
        aria-label="Shortcut area"
        aria-describedby="shortcut-help"
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <p id="shortcut-help">Click here, then press a shortcut. Control+K opens the command palette.</p>
        <p className="result">
          Last shortcut: <kbd>{last}</kbd>
        </p>
        {ran ? <p className="result">Command run: {ran}</p> : null}
      </div>
      {palette ? (
        <Modal
          id="command-palette"
          title="Command palette"
          onClose={() => {
            setPalette(false);
            setCommand('');
          }}
        >
          <div className="field">
            <label htmlFor="command-search">Search commands</label>
            <input
              id="command-search"
              type="text"
              autoComplete="off"
              value={command}
              onChange={(event) => setCommand(event.target.value)}
            />
          </div>
          <ul className="plain-list command-list" aria-label="Results">
            {matches.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  className="button button-wide"
                  onClick={() => {
                    setRan(item);
                    setPalette(false);
                    setCommand('');
                  }}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
          {matches.length === 0 ? <p>No commands match.</p> : null}
        </Modal>
      ) : null}
    </>
  );
}

export function InputsPage() {
  const [text, setText] = useState('');
  const [password, setPassword] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [comment, setComment] = useState('');
  const [fruit, setFruit] = useState('');
  const [colors, setColors] = useState<string[]>([]);
  const [toppings, setToppings] = useState<string[]>([]);
  const [size, setSize] = useState('');
  const [notifications, setNotifications] = useState(false);
  const [volume, setVolume] = useState(50);
  const [color, setColor] = useState('#1d4ed8');
  const [files, setFiles] = useState<string[]>([]);
  const [meetingTime, setMeetingTime] = useState('');
  const [reminderAt, setReminderAt] = useState('');

  const summary = {
    text,
    passwordLength: password.length,
    quantity,
    comment,
    fruit,
    colors,
    toppings,
    size,
    notifications,
    volume,
    color,
    files,
    meetingTime,
    reminderAt,
  };

  return (
    <PlaygroundPage title="Inputs practice" intro="One of every input type. The summary at the bottom shows the current values.">
      <Exercise id="text-inputs" title="Text inputs">
        <div className="form-grid">
          <div className="field">
            <label htmlFor="input-text">Full name</label>
            <input id="input-text" type="text" autoComplete="off" value={text} onChange={(event) => setText(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="input-password">Secret word</label>
            <input
              id="input-password"
              type="password"
              autoComplete="off"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="input-number">Quantity</label>
            <input
              id="input-number"
              type="number"
              min={0}
              max={100}
              step={1}
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="input-textarea">Comment</label>
            <textarea id="input-textarea" rows={3} value={comment} onChange={(event) => setComment(event.target.value)} />
          </div>
        </div>
      </Exercise>

      <Exercise id="choice-inputs" title="Choices">
        <div className="form-grid">
          <div className="field">
            <label htmlFor="input-select">Favorite fruit</label>
            <select id="input-select" value={fruit} onChange={(event) => setFruit(event.target.value)}>
              <option value="">Choose a fruit</option>
              <option value="apple">Apple</option>
              <option value="banana">Banana</option>
              <option value="cherry">Cherry</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="input-multi">Colors</label>
            <select
              id="input-multi"
              multiple
              size={4}
              value={colors}
              onChange={(event) => setColors(Array.from(event.target.selectedOptions, (option) => option.value))}
            >
              <option value="red">Red</option>
              <option value="green">Green</option>
              <option value="blue">Blue</option>
              <option value="yellow">Yellow</option>
            </select>
          </div>
        </div>
        <fieldset className="fieldset">
          <legend>Toppings</legend>
          <div className="choice-row">
            {TOPPINGS.map((topping) => (
              <label key={topping} className="choice">
                <input
                  type="checkbox"
                  name="toppings"
                  value={topping}
                  checked={toppings.includes(topping)}
                  onChange={(event) =>
                    setToppings((list) =>
                      event.target.checked ? TOPPINGS.filter((item) => item === topping || list.includes(item)) : list.filter((item) => item !== topping),
                    )
                  }
                />
                {topping}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="fieldset" role="radiogroup" aria-labelledby="size-legend">
          <legend id="size-legend">Size</legend>
          <div className="choice-row">
            {SIZES.map((option) => (
              <label key={option} className="choice">
                <input type="radio" name="size" value={option} checked={size === option} onChange={() => setSize(option)} />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
        <Switch id="input-switch" label="Email notifications" checked={notifications} onChange={setNotifications} />
      </Exercise>

      <Exercise id="special-inputs" title="Slider, color and file">
        <div className="form-grid">
          <div className="field">
            <label htmlFor="input-range">Volume</label>
            <div className="slider-row">
              <input
                id="input-range"
                type="range"
                min={0}
                max={100}
                step={5}
                value={volume}
                onChange={(event) => setVolume(event.target.valueAsNumber)}
              />
              <span className="slider-value" aria-hidden="true">
                {volume}
              </span>
            </div>
          </div>
          <div className="field">
            <label htmlFor="input-color">Accent color</label>
            <input id="input-color" type="color" value={color} onChange={(event) => setColor(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="input-file">Upload a document</label>
            <input
              id="input-file"
              type="file"
              multiple
              onChange={(event) => setFiles(Array.from(event.target.files ?? [], (file) => file.name))}
            />
          </div>
        </div>
      </Exercise>

      <Exercise id="date-time-inputs" title="Time and date-time">
        <p>
          Native pickers. <code>fill()</code> takes <code>HH:mm</code> for a time and <code>yyyy-MM-ddTHH:mm</code> for a
          date-time.
        </p>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="input-time">Meeting time</label>
            <input id="input-time" type="time" value={meetingTime} onChange={(event) => setMeetingTime(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="input-datetime">Reminder at</label>
            <input
              id="input-datetime"
              type="datetime-local"
              value={reminderAt}
              onChange={(event) => setReminderAt(event.target.value)}
            />
          </div>
        </div>
      </Exercise>

      <Exercise id="key-search" title="Search as you type">
        <p>This box reacts to key presses only. Fill it in one step and nothing happens; press the keys and it searches.</p>
        <KeySearch />
      </Exercise>

      <Exercise id="rich-text" title="Rich text">
        <p>A contenteditable box. Select text, then use Bold or Italic.</p>
        <RichText />
      </Exercise>

      <Exercise id="typed-input" title="Format as you type">
        <p>This field listens to key presses. Type into it key by key.</p>
        <CardField />
      </Exercise>

      <Exercise id="shortcuts" title="Keyboard shortcuts">
        <Shortcuts />
      </Exercise>

      <Exercise id="summary" title="Current values">
        <pre className="code-block" data-testid="input-summary">
          {JSON.stringify(summary, null, 2)}
        </pre>
      </Exercise>
    </PlaygroundPage>
  );
}
