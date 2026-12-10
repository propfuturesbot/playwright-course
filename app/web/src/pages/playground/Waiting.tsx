import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Exercise, PlaygroundPage } from './Index';

/** True once `ms` milliseconds have passed since the component mounted. */
function useAfter(ms: number): boolean {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setDone(true), ms);
    return () => window.clearTimeout(timer);
  }, [ms]);
  return done;
}

function Clicked({ when, children }: { when: boolean; children: ReactNode }) {
  return when ? <p className="result">{children}</p> : null;
}

function EnabledLater() {
  const ready = useAfter(3000);
  const [clicked, setClicked] = useState(false);
  return (
    <Exercise id="enabled-later" title="Enabled after 3 seconds">
      <button type="button" className="button" disabled={!ready} onClick={() => setClicked(true)}>
        Confirm booking
      </button>
      <Clicked when={clicked}>Booking confirmed</Clicked>
    </Exercise>
  );
}

function AppearsLater() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    // The only random value in the app: a delay between 1 and 4 seconds.
    const delay = 1000 + Math.random() * 3000;
    const timer = window.setTimeout(() => setShown(true), delay);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <Exercise id="appears-later" title="Appears after 1 to 4 seconds">
      {shown ? <p className="result">The courier has arrived</p> : <p className="muted">Waiting for the courier...</p>}
    </Exercise>
  );
}

function MovingButton() {
  const [clicked, setClicked] = useState(false);
  return (
    <Exercise id="moving" title="Moves for 1 second">
      <p>The button slides in for one second before it settles.</p>
      <div className="moving-track">
        <button type="button" className="button moving-button" onClick={() => setClicked(true)}>
          Claim reward
        </button>
      </div>
      <Clicked when={clicked}>Reward claimed</Clicked>
    </Exercise>
  );
}

function CoveredButton() {
  const uncovered = useAfter(2000);
  const [clicked, setClicked] = useState(false);
  return (
    <Exercise id="covered" title="Covered by an overlay for 2 seconds">
      <div className="cover-box">
        <button type="button" className="button" onClick={() => setClicked(true)}>
          Send report
        </button>
        {uncovered ? null : (
          <div className="cover-overlay" data-testid="cover-overlay">
            Loading...
          </div>
        )}
      </div>
      <Clicked when={clicked}>Report sent</Clicked>
    </Exercise>
  );
}

function InertRegion() {
  const active = useAfter(2000);
  const [clicked, setClicked] = useState(false);
  return (
    <Exercise id="inert" title="Inert for 2 seconds">
      <div className={active ? 'inert-box' : 'inert-box is-inert'} inert={!active} data-testid="inert-region">
        <div className="field">
          <label htmlFor="inert-name">Nickname</label>
          <input id="inert-name" type="text" autoComplete="off" />
        </div>
        <button type="button" className="button" onClick={() => setClicked(true)}>
          Save nickname
        </button>
      </div>
      <Clicked when={clicked}>Nickname saved</Clicked>
    </Exercise>
  );
}

function LateHydrated() {
  const hydrated = useAfter(2000);
  const [clicks, setClicks] = useState(0);
  return (
    <Exercise id="late-hydrated" title="Ignores clicks for the first 2 seconds">
      <p>The button looks ready at once, but its click handler is attached 2 seconds after the page loads.</p>
      <button
        type="button"
        className="button"
        data-hydrated={hydrated ? 'true' : 'false'}
        onClick={hydrated ? () => setClicks((count) => count + 1) : undefined}
      >
        Subscribe
      </button>
      <p className="result">{clicks === 0 ? 'Not subscribed' : `Subscribed (${clicks} ${clicks === 1 ? 'click' : 'clicks'})`}</p>
    </Exercise>
  );
}

const TOTAL_FEED = 200;
const FEED_BATCH = 20;

function InfiniteList() {
  const [count, setCount] = useState(FEED_BATCH);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // When the sentinel at the bottom scrolls into view, ask for more.
  useEffect(() => {
    const box = boxRef.current;
    const sentinel = sentinelRef.current;
    if (!box || !sentinel || count >= TOTAL_FEED) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setLoading(true);
      },
      { root: box },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [count]);

  // Each batch arrives 400 ms after it is requested.
  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => {
      setCount((value) => Math.min(TOTAL_FEED, value + FEED_BATCH));
      setLoading(false);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [loading]);

  return (
    <Exercise id="infinite" title="Loads more on scroll">
      <p>
        Showing {count} of {TOTAL_FEED} items
      </p>
      <div ref={boxRef} className="scroll-box" tabIndex={0} role="group" aria-label="Activity feed">
        <ul className="plain-list" aria-label="Activity">
          {Array.from({ length: count }, (_, index) => (
            <li key={index} className="feed-row">
              Activity {index + 1}
            </li>
          ))}
        </ul>
        {count < TOTAL_FEED ? (
          <div ref={sentinelRef} className="feed-row muted">
            {loading ? 'Loading more...' : 'Scroll for more'}
          </div>
        ) : (
          <div className="feed-row muted">End of the list</div>
        )}
      </div>
    </Exercise>
  );
}

const ROW_COUNT = 10000;
const ROW_HEIGHT = 32;
const VIEW_HEIGHT = 320;
const OVERSCAN = 3;

/** Hand-written virtual list: only the rows near the viewport are in the DOM. */
function VirtualList() {
  const [scrollTop, setScrollTop] = useState(0);
  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const last = Math.min(ROW_COUNT - 1, Math.ceil((scrollTop + VIEW_HEIGHT) / ROW_HEIGHT) + OVERSCAN);
  const rows: number[] = [];
  for (let index = first; index <= last; index += 1) rows.push(index);

  return (
    <Exercise id="virtual" title="Virtualized list of 10,000 rows">
      <p>Rows outside the visible window do not exist in the page until you scroll to them.</p>
      <div
        className="scroll-box virtual-box"
        style={{ height: VIEW_HEIGHT }}
        tabIndex={0}
        role="group"
        aria-label="Inventory rows"
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      >
        <ul className="virtual-spacer" style={{ height: ROW_COUNT * ROW_HEIGHT }} aria-label="Inventory">
          {rows.map((index) => (
            <li
              key={index}
              className="virtual-row"
              style={{ top: index * ROW_HEIGHT, height: ROW_HEIGHT }}
              aria-setsize={ROW_COUNT}
              aria-posinset={index + 1}
            >
              Row {index + 1}
            </li>
          ))}
        </ul>
      </div>
    </Exercise>
  );
}

export function WaitingPage() {
  // Changing the key remounts every exercise, which restarts its timer.
  const [run, setRun] = useState(1);
  return (
    <PlaygroundPage title="Waiting practice" intro="Each exercise starts its timer when the page loads.">
      <p>
        <button type="button" className="button" onClick={() => setRun((value) => value + 1)}>
          Restart timers
        </button>
      </p>
      <div key={run}>
        <EnabledLater />
        <AppearsLater />
        <MovingButton />
        <CoveredButton />
        <InertRegion />
        <LateHydrated />
        <InfiniteList />
        <VirtualList />
      </div>
    </PlaygroundPage>
  );
}
