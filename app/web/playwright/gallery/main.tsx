// The component gallery for Playwright's mount fixture (the contract in the
// playwright-component-testing skill, references/gallery-spec.md). Served by
// the Vite dev server at /playwright/gallery/index.html; vite build ignores it.
import { StrictMode, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import '../../src/styles.css';

type Props = Record<string, unknown>;
type StoryModule = Record<string, ComponentType<Props>>;

declare global {
  interface Window {
    mount(params: { story: string; props?: Props }): Promise<void>;
    unmount(): Promise<void>;
  }
}

// Every *.story.tsx under src; a story id is its path under src without
// .story.tsx, plus the export name: components/Combobox/Countries.
const stories = import.meta.glob<StoryModule>('../../src/**/*.story.tsx');
const id = (file: string) => file.replace(/^(\.\.\/)+src\//, '').replace(/\.story\.\w+$/, '');

async function resolve(storyId: string) {
  const sep = storyId.lastIndexOf('/');
  const [path, name] = [storyId.slice(0, sep), storyId.slice(sep + 1)];
  // The full path, or any unique ending of it: Combobox/Countries.
  const file = Object.keys(stories).find((f) => id(f) === path || id(f).endsWith('/' + path));
  const mod = file ? await stories[file]() : undefined;
  return mod?.[name];
}

const rootElement = document.getElementById('root')!;
let root: Root | undefined;

window.mount = async ({ story, props }) => {
  const Story = await resolve(story);
  if (!Story) throw new Error(`Unknown story: ${story}`);
  // One root for every call, so update() keeps the component's state.
  root ??= createRoot(rootElement);
  // flushSync: a render error rejects mount() instead of being lost.
  flushSync(() =>
    root!.render(
      <StrictMode>
        <Story {...props} />
      </StrictMode>,
    ),
  );
};

window.unmount = async () => {
  root?.unmount();
  root = undefined;
};
