# technical-diagrams — Animated Moving SVG Technical & Architecture Diagrams

## Scope

- Generation of animated, moving technical diagrams for software architectures, request journeys, CI/CD pipelines, and infrastructure topologies.
- Native, dependency-free SVG/HTML output using SVG `stroke-dashoffset` flowing dashed connectors and CSS `offset-path` traveling packet dots.
- Zero client-side JavaScript or external libraries required (`<15KB` standalone payload).
- Seamless embedding into Astro (`.astro`), Next.js (`.tsx`), and Markdown/MDX documentation.

## Deliverable

A single, self-contained SVG or HTML snippet containing styled vector elements, semantic component colors, smooth looping CSS animations with a static reduced-motion state, and animated request paths.

## Two Core Visualization Modes

### 1. Flow Mode (Pipelines, Workflows, & State Machines)
- **Use When**: Visualizing CI/CD pipelines, sequential checkout flows, multi-step agent loops, or state transitions.
- **Visual Behavior**: Dashed connector paths stream in the direction of execution from START to END through parallel branches and joins.
- **Stage Semantics (never colour-only)**:
  - `Neutral Grey/Slate` + `QUEUED` label and dashed outline: default execution path.
  - `Accent Cyan/Indigo` + `RUNNING` label and ring outline: active running pipeline stage.
  - `Success Emerald` + `PASSED` label and solid double border: completed/approved transition.
  - `Failure Rose` + `FAILED` label and hatch pattern or broken border: error/rollback branch.
  - Always label stages in text and repeat state in shape, border, icon, or pattern; include a legend so meaning survives greyscale and colour-vision deficiency.

### 2. Architecture Mode (Systems, Topology, & Request Journeys)
- **Use When**: Visualizing microservices platforms, cloud infrastructure, database clusters, and API gateways.
- **Visual Behavior**: Glowing light dots travel along connection paths like live network packets (e.g. client → ingress → payment service → database and back).
- **Component Legend (never colour-only)**: pair every tint with a text label and a distinct shape or pattern.
  - Ingress / API Gateway: high-contrast double-border entry boundary labelled `GATEWAY`.
  - Core Services: rounded rectangular containers with service-name labels.
  - Data Stores: database cylinder vectors labelled `DATA`.
  - Event Bus / Queue: dashed horizontal ribbon labelled `EVENT BUS` with directional arrowheads.

## Technical Implementation Pattern (Zero Runtime Dependencies)

### Flowing Stream Connector (Pure CSS)
```html
<path d="M 50,100 L 250,100" 
      stroke="#38bdf8" 
      stroke-width="2" 
      stroke-dasharray="6,6" 
      class="flowing-path" />

<style>
  @keyframes flow {
    from { stroke-dashoffset: 24; }
    to { stroke-dashoffset: 0; }
  }
  .flowing-path {
    animation: flow 1.2s linear infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    .flowing-path { animation: none; stroke-dasharray: none; }
  }
</style>
```

### Traveling Request Packet (CSS `offset-path`)
CSS motion stays inside the same reduced-motion media query; SMIL packet motion is avoided because it keeps running under `prefers-reduced-motion` without JavaScript.

```html
<circle r="3.5" fill="#38bdf8" filter="url(#glow)" class="packet" />

<style>
  .packet {
    offset-path: path("M 50,100 L 250,100");
    offset-distance: 0%;
    animation: packet-travel 2s linear infinite;
  }
  @keyframes packet-travel {
    from { offset-distance: 0%; }
    to   { offset-distance: 100%; }
  }
  @media (prefers-reduced-motion: reduce) {
    .packet { animation: none; offset-distance: 100%; }
  }
</style>
```

## Quality Gate

- [ ] Single self-contained SVG/HTML with zero external runtime JavaScript.
- [ ] Strictly respects `prefers-reduced-motion` media query (every animation has a static fallback for accessibility).
- [ ] Total SVG payload remains `<15KB`.
- [ ] Meaning never relies on colour alone: stages and nodes carry text labels plus shape, border, icon, or hatch-pattern cues.
- [ ] Text contrast meets WCAG 2.2 AA (4.5:1 for normal text; 3:1 for large text and UI/graphic boundaries).
- [ ] Text labels remain crisp and legible in both light and dark themes.
- [ ] Request packet animations clearly indicate direction of data flow.

## Routing

- Interactive UI components and Framer Motion / Motion.dev code → `muse-animate` (build mode).
- Full brand design system color tokens and typography → `muse-design`.
- High-level project requirements and architecture documents → `muse-webdev` / `muse-new-project`.
