# Three.js scene plan

122 lectures carry a `3D scene (Three.js)` line in `outline/part-*.md`. Instead of 122 one-off scenes we build nine
reusable kits once, then each lecture's scene is a configuration of a kit: which objects, which labels, which motion.

## Where and how

- Built in the course's own Remotion project (`course/video`) with `@remotion/three` (React Three Fiber), or rendered
  from a Three.js page we control. Not in CourseSmith: its scene code may import only from `remotion` and
  `@remotion/shapes`.
- Rendered to MP4 segments and joined to the lecture film like the IDE segments.
- In addition to the 1 or 2 sketchboard images, never a replacement for them.
- Every frame goes through the pre-upload OCR scan (`docs/CODE-ON-SCREEN-RULES.md` section C) like the rest of the film.

## Rules (binding)

1. **Labels are plain words.** Zero readable code or code-like text: no braces, arrows, semicolons, `$`, `npx`, file
   names, or method names in code form. Every word on screen is a plain-English label we write into the kit config.
   Real code appears only in IDE segments rendered from repo files.
2. If an AI-drawn cartoon scene (CourseSmith sketchboard or stick figure) ever shows code, it is replaced with a
   MotionCraft or Three.js scene or a real code segment, never retried as a cartoon.
3. Screens on any 3D device (laptop, phone, monitor) are blank or show one icon.

## Visual language (all kits)

- Ground: dark `#09090b`, soft fog, one key light and a rim light. Camera moves slowly (orbit, dolly, dive), no shake.
- Accent: blue `#3d66f2` for the active path or object, teal `#0d5048` for structure (platforms, floors, roads).
- Pastels for categories: peach, lilac, mint (one per kind of object, the same meaning in every lecture).
- Status: green for pass, red for fail, amber for flaky or idle.
- Labels: bold sans, high contrast, billboarded toward the camera, at most four words each, set in the kit config.
- Rounded boxes and glass panels, no realistic textures. Motion eases in and out; one idea moves at a time.

## The kits

### 1. Browser-server-driver stack (6 lectures)
Runner block, Playwright server box, browser blocks, and the wire labelled "protocol" between them; packets travel the
wire and land as a dot on the browser. Used by: 2.5, 2.6, 30.1, 30.6, 30.7, 30.12.

### 2. Worker lanes and shards (16 lectures)
Parallel lanes or towers with test cards dealt into them, number badges, locks, collapsing and re-rising towers,
piles cut into shards. Used by: 15.5, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7, 18.3, 20.3, 30.2, 30.3, 30.10, 33.9, 37.1,
37.2, 37.5.

### 3. Trace timeline (23 lectures)
A horizontal timeline with bands, nested bars, film-strip frames, a network lane, markers, a countdown ring and a
cassette. Used by: 9.1, 9.2, 9.3, 9.4, 9.5, 10.1, 15.3, 15.4, 16.6, 18.1, 18.4, 18.7, 20.2, 22.2, 30.4, 30.9, 31.2,
31.3, 31.4, 31.7, 31.8, 37.6, 38.2.

### 4. Request journey (22 lectures)
Client or browser block, a road, packets that open like parcels, a server tower with doors, checkpoints that fake,
change or stop packets, tunnels, a recorder. Used by: 2.3, 20.4, 21.1, 21.3, 21.4, 21.5, 21.6, 21.7, 21.8, 26.1, 26.2,
26.3, 26.4, 27.1, 27.6, 29.1, 29.2, 29.5, 30.8, 33.2, 43.3, 44.2.

### 5. CI fan-out (21 lectures)
A beacon (a push), runner machines that rise and sink, a fan of machines or browsers, stations on a track, result
flags, a crane to an "artifacts" shelf, packets merging into one report, a sorter with chutes. Used by: 16.1, 16.2,
27.7, 30.11, 36.1, 36.2, 36.3, 36.4, 36.6, 37.3, 37.4, 37.7, 37.8, 38.1, 38.5, 40.1, 40.4, 43.1, 43.4, 44.1, 44.4.

### 6. Isolation boxes for contexts (9 lectures)
Sealed glass rooms with their own cookie jar and storage shelf, nested boxes (browser, context, page, frame), key cards
that open doors already signed in. Used by: 16.4, 17.1, 20.1, 20.5, 27.4, 29.3, 30.5, 47.5, 47.6.

### 7. Layer stack (11 lectures)
Glass floors or layers that separate and assemble, rule cards beside each floor, downward-only arrows, a pyramid, tool
trays that lock together. Used by: 2.1, 2.2, 2.4, 15.1, 15.6, 15.9, 32.2, 32.3, 32.4, 33.8, 50.1.

### 8. Agent workbench (11 lectures)
An agent block with a socket labelled "MCP", tool drawers, a rulebook, robot stations on a conveyor passing plain cards
(plan, test, fix), a node tree with number badges. Used by: 46.2, 47.1, 47.3, 47.4, 48.5, 49.1, 49.3, 49.4, 49.5, 50.3,
50.8.

### 9. Snapshot plates (3 lectures)
Translucent page plates that slide over each other with differing pixels glowing, per-platform plates, a page peeling
into its accessibility tree. Used by: 23.1, 23.2, 23.5.

## Build order

1. Kits 1, 2 and 3 first (sections 9, 15, 17, 30 lean on them), checked on the three pilot films.
2. Kits 4 and 6 before sections 20, 21, 26, 27, 29.
3. Kits 5, 7, 8, 9 before parts 6, 8 and 10.
4. For each kit: one render of every lecture config, then an OCR pass on those renders before any film uses them.

## Counts per section

2: 6 · 9: 5 · 10: 1 · 15: 6 · 16: 4 · 17: 7 · 18: 4 · 20: 5 · 21: 7 · 22: 1 · 23: 3 · 26: 4 · 27: 4 · 29: 4 ·
30: 12 · 31: 5 · 32: 3 · 33: 3 · 36: 5 · 37: 8 · 38: 3 · 40: 2 · 43: 3 · 44: 3 · 46: 1 · 47: 5 · 48: 1 · 49: 4 ·
50: 3. Total 122. Interview corners with a recap scene: 17.7, 30.12, 37.8.
