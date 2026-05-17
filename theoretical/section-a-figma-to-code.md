# Section A — Figma-to-Code Approaches

Three ways to go from Figma to production code, evaluated against the actual
stack this booking app runs on — and a hands-on run of the one I'd reach for.

The evaluation only makes sense if the stack is on the table first. What
separates a "looks right" conversion from a shippable one is almost never the
layout — it's whether the output belongs in the architecture you already have.

---

## 1. The stack we are converting *into* — and why it changes the question

"Generate React from a Figma frame" sounds like one problem. It is really two,
and the second one is where the time goes:

1. **Draw the boxes** — reproduce the layout, spacing and type of the frame.
2. **Re-express it in our system** — our tokens, our primitives, our state
   layer, our conventions.

Step 1 is close to solved; every approach below does it acceptably. Step 2 is
the whole game, and it is entirely a function of how much of *our* system the
tool can actually see. So the stack has to be on the table before we score
anything:

| Concern | What we run | Why a Figma-to-code tool tends to get it wrong |
| --- | --- | --- |
| **Framework** | Next.js 15, **App Router**, React 19, Server Components by default | Tools default to Pages Router idioms or stamp `"use client"` on everything. |
| **Language** | TypeScript, `strict` **and** `noUncheckedIndexedAccess` | Generated code is loosely typed — `any`, non-null `!`, unguarded index access — and fails our compiler, not just our review. |
| **Styling — primary** | Tailwind 3.4, config-driven tokens (`tailwind.config.ts`) | Tools emit raw hex and arbitrary values (`bg-[#f3f3f3]`) instead of the named token (`bg-neutral-100`). |
| **Styling — tokens** | A SCSS mirror (`_tokens.scss`) kept in sync with the Tailwind config by hand | No tool knows two token files exist, let alone that they must agree. |
| **Component library — MUI** | `@mui/material` v9, used **deliberately narrowly**: `AppRouterCacheProvider` for SSR-safe Emotion; feedback/loading primitives that would be painful to hand-roll cleanly (`<Skeleton>`, `<Alert>`, `<Chip>`, `<CircularProgress>`). Design-system components — buttons, inputs, modals — stay in `components/ui/`. | Tools treat MUI as all-or-nothing — either MUI-ify every button and input, or ignore MUI entirely and hand-roll a `<Skeleton>` out of pulsing `<div>`s. |
| **Component library — bespoke** | Hand-rolled Tailwind primitives in `components/ui/` — `Button`, `Field`, `Checkbox`, `Modal`, `NumberStepper` | Tools cannot detect a primitive they cannot see, so they re-implement inputs and buttons inline every frame. |
| **Server state** | TanStack Query — all fetching, caching, loading/error states | Generated components hard-code data as string literals; there is no fetch, no `isLoading`, no error branch. |
| **Client state** | Zustand — the booking cart (`useCartStore`), multi-room | Generated components render one hard-coded card; the "multiple rooms" requirement is invisible in a static frame. |

The MUI line is the one most evaluations miss, so it is worth stating plainly as
a senior would in review. **MUI in this codebase is a scalpel, not a foundation.**
We use it for two categories — keeping Emotion's critical CSS SSR-safe under the
App Router, and feedback/loading primitives that would be painful to hand-roll
cleanly (`<Skeleton>`, `<Alert>`, `<Chip>`, `<CircularProgress>`) — and we hand-rolled the
design-system primitives in Tailwind on purpose, because theming MUI to a
pixel-specific Figma design system costs more than it saves and drags a second
styling runtime into every form control. That is a *convention*, and it is
invisible in any single frame. A tool that cannot read the codebase will violate
it in one of two opposite directions every time. Holding that convention is the
single best probe for separating the three approaches below.

"Production-quality", then, has a concrete definition for this assignment:
**code a teammate would not be able to tell was AI-assisted** — App Router
correct, strictly typed, token-driven, reusing our primitives, MUI only where we
already use MUI, data-bound through Query/Zustand, and accessible by default.

---

## 2. The approaches evaluated

| # | Approach | What it is | What it can *see* |
| --- | --- | --- | --- |
| **1** | **Screenshot → multimodal LLM** | Export a frame as PNG, paste into Claude/GPT, ask for React + Tailwind. | Pixels only. |
| **2** | **Plugin code generators** | Figma plugins that read the file directly and emit code — Anima, Locofy, builder.io, Figma's own Dev Mode "code" panel. A button in the Figma UI. | The Figma file (layers, variables, auto-layout). |
| **3** | **Dev Mode MCP + agentic coding tool** | Figma's official MCP server (`mcp.figma.com`) wired into an agent (Claude Code, Cursor) that also has the repo open. | The Figma file **and** the codebase, in one context. |

The axis that actually matters is the last column — **what the tool can see**
— because that's what determines where the cleanup lands: a separate pass after
the fact, a different tool, or inside the same conversation.

A fourth option — hand-coding from the design with only editor autocomplete — is
the baseline the others are measured against. It is the highest fidelity and the
slowest; it is what we did for [`payment-validation.ts`](../booking%20app/src/lib/payment-validation.ts)
and the design-token files, and it is the right call for small, judgement-heavy
surfaces. It is not an "AI approach", so it is not scored, but it is the fallback
whenever an approach's cleanup cost exceeds its generation saving.

---

## 3. Evaluation

Each approach is scored against the brief's five criteria — **code quality,
design-system fidelity, speed/time-to-shippable, accessibility, and fit/ROI** —
plus the one probe the brief implies but does not name: **does the output
respect a hybrid styling stack** (Tailwind primary, MUI narrow, SCSS mirror)?

### Approach 1 — Screenshot → multimodal LLM

**Code quality.** Plausible at a glance, not idiomatic. The model infers
structure from a flat raster, so it produces one large component, guesses flex
vs. grid, and invents class values. It has no idea our `Field`, `Checkbox` or
`Button` primitives exist, so it re-implements every input inline. It does not
know the App Router boundary rules, so it either marks everything `"use client"`
or nothing. The output compiles; it does not *belong*.

**Design-system fidelity.** The weakest point. The model reads colour off
pixels — `#1F1F1F` comes back as `#1e1e1e` or `text-gray-900`; `#5E5E5E`
becomes `text-gray-500`. Spacing is eyeballed, so a 16px gap lands on `gap-4` by
luck and `gap-3` when the luck runs out. It cannot see Figma variables at all,
and it cannot tell a *repeated component* from *coincidentally similar pixels* —
two room cards become two copy-pasted blocks.

**Hybrid-stack probe.** Fails hardest here. From a screenshot the model cannot
know MUI exists, so a loading state — if it produces one at all — is a
hand-rolled pulsing `<div>`, never `<Skeleton>`. It picks one styling system by
guess (usually inline styles or Tailwind) and applies it uniformly, so the
deliberate "MUI narrow, Tailwind everywhere else" split is impossible to honour.
It does not know there is a SCSS token mirror to keep in sync, because nothing in
a PNG hints at one.

**Speed / time-to-shippable.** Fast to *generate* (seconds), slow to *ship*.
The errors are dimensional — a shade off, a pixel off — so cleanup is a nudging
loop against the screenshot, and dimensional bugs are exactly the ones that
survive a casual review and resurface as visual drift weeks later.

**Accessibility & semantic HTML.** Poor by default — `<div>`/`<p>` soup, no
landmarks, no `<label>` association, no `<th>`/`<ul>`. It *can* be coaxed with
an explicit prompt, but nothing in a screenshot signals "this is a heading" or
"this is a list", so the model is guessing at semantics on top of everything
else.

**Fit / ROI for our team.** Low for production. Its real niche is when you have
**no access to the file** — a competitor's UI, a design trapped in a PDF, a
whiteboard photo. For that it is unbeatable. For a file we own, discarding the
structured data Figma already holds is self-sabotage.

### Approach 2 — Plugin code generators (Anima / Locofy / Figma Dev Mode panel)

**Code quality.** The long-standing weak spot. Plugins read the file faithfully
but emit *their* idea of code: deeply nested wrappers, absolute positioning where
auto-layout was missing, machine-named classes (`frame-6377`, `group-12`).
Figma's newer Dev Mode panel and Code Connect have improved this materially —
Code Connect in particular lets you pre-map a Figma component to a real
codebase component — but the *default* export is still structured for pixel
accuracy, not for a human to maintain, and none of it knows our component
library unless we invest in wiring Code Connect first.

**Design-system fidelity.** Best-in-class at *extraction* — if the file uses
Figma variables and auto-layout, the plugin pulls exact colours, the type ramp
and spacing. The catch is structural: it emits *its own* token set — a generated
`theme.ts`, a CSS-vars block — not a mapping onto our `tailwind.config.ts` and
`_tokens.scss`. And component detection only fires on things that are Figma
*components*; anything built as a plain frame is duplicated. So fidelity is high,
but the result is a **parallel** design system sitting next to ours, not ours.

**Hybrid-stack probe.** Structurally incapable of the narrow-MUI convention.
A plugin has one output target per export — Tailwind, *or* MUI, *or*
styled-components, *or* plain CSS. Choose MUI and every `Field` becomes a
`<TextField>` and every button a MUI `<Button>` — the exact opposite of our
convention. Choose Tailwind and you lose `<Skeleton>` entirely. There is no
export mode for "MUI here, Tailwind there, and a SCSS mirror kept in sync",
because that rule lives in our heads and our repo, not in the Figma file.

**Speed / time-to-shippable.** Fast first render, deceptive total. "Time to
shippable" is poor because cleanup is often a *rewrite* — re-homing the markup
onto our primitives and tokens is more work than starting from the structured
data directly. Add a tool/seat dependency and export-format lock-in on top.

**Accessibility & semantic HTML.** Generally the weakest of the three.
Pixel-faithful export is inherently positional — `<div>` stacks, no roles, no
heading levels, labels not associated with inputs. Some tools ship an
accessibility pass; in practice it is partial.

**Fit / ROI for our team.** Moderate, and *context-dependent*. For a one-off
marketing page, or to hand a non-developer a clickable starting point, the ROI is
real. For a component-driven app like this booking flow — where the win is
*reusing* `Field`/`Checkbox`/`Button` and respecting the MUI boundary — a tool
that does not know those exist actively fights us. Lock-in is a strategic cost,
not just a line-item one.

### Approach 3 — Dev Mode MCP + agentic coding tool

**Code quality.** The MCP's *raw* output is no better than a plugin's — React +
Tailwind reference code, `data-node-id` litter, machine markup (see the
demonstration below; it is genuinely ugly). The difference is **who cleans it up
and when**. The agent holds the design response *and the whole codebase* in one
context, and the MCP server explicitly instructs it to *convert to the target
stack*. So cleanup is not a second tool or a manual pass — it is the same
conversation. With our conventions in context, "use the `Field` primitive, map
colours to tokens, make it a list" is one instruction, not a refactor. Output
quality ends up as good as the prompts and the codebase conventions guiding it.

**Design-system fidelity.** Strong on extraction, with one honest caveat.
`get_design_context` returns the **real variable names and values** — in our run
it reported `Neutrals-100: #F3F3F3`, `Neutrals-300: #5E5E5E`,
`Base/Regular/Sans: Roboto 16/24` and so on — so there is no pixel-guessing; the
agent can map `#F3F3F3` straight to `bg-neutral-100`. The caveat is the same as
every other approach: **reusable-component detection is still weak.** In our run
the MCP duplicated the two room cards as two literal markup blocks. Spotting
"this is one component rendered twice" remained a human/agent judgement call —
but it is a *cheap* call here, because the agent can see the existing `.map()`
patterns in the file and apply them once told.

**Hybrid-stack probe.** This is where Approach 3 separates from the field. The
narrow-MUI convention is not in the Figma file — but it *is* in the repo, and
the agent reads the repo. It can see `layout.tsx` wires `AppRouterCacheProvider`,
that every file under `components/booking/skeletons/` imports
`@mui/material/Skeleton`, and that `components/ui/` is hand-rolled Tailwind with
no MUI import anywhere. So when asked for a loading state it reaches for
`<Skeleton>`; when asked for a form control it reaches for `<Field>`. The
convention is **discoverable** rather than dictated frame-by-frame. Same for the
SCSS mirror: the agent can see `_tokens.scss` exists and that it must agree with
`tailwind.config.ts`, and flag drift instead of silently introducing it.

**Speed / time-to-shippable.** Best of the three to *shippable*, because
generation and conversion collapse into one loop. There is no
export-import-fix round trip; the agent writes the converted file directly into
the project. The honest cost is **setup friction** — see the workflow notes.

**Accessibility & semantic HTML.** Raw output is the usual `<div>`/`<p>` soup.
But the agent, given one standing instruction ("semantic landmarks, real
headings, associated labels"), produces `<aside>`, `<ul>`/`<li>`, `<h2>`/`<h3>`
without re-prompting per frame. Not free, but the cheapest of the three to make
correct, because it is fixed in the same pass as everything else.

**Fit / ROI for our team.** Highest for a small team already in-stack. It works
in the editor we already use, against the component library we already have,
with no plugin lock-in and no parallel token system. The MCP server is the
integration point; the agent does the stack-specific judgement. The ROI
precondition is that the team already works with an agentic tool — which we do.

---

## 4. Side-by-side summary

| Criterion | 1 — Screenshot LLM | 2 — Plugin generators | 3 — Dev Mode MCP + agent |
| --- | --- | --- | --- |
| **Code quality** (idiomatic, maintainable) | Low — guessed structure, ignores our primitives | Low–Mid — faithful but machine markup, parallel system | **Mid–High** — raw output rough, converted in-context to our patterns |
| **Design fidelity** (colour/type/spacing) | Low — pixel-guessed, no variables | **High** extraction, but exports *its own* tokens | **High** — real variable names + values returned |
| **Reusable components** | Duplicates markup | Detects Figma components only; else duplicates | Duplicates by default; agent collapses to `.map()` |
| **Hybrid stack** (Tailwind + narrow MUI + SCSS mirror) | Cannot see MUI or the mirror; guesses one system | One target per export — all-MUI or no-MUI | **Respects it** — convention is read from the repo |
| **Time-to-shippable** (incl. cleanup) | Fast gen, slow ship — dimensional cleanup | Fast gen, slow ship — cleanup is a rewrite | **Fastest to ship** — one loop, writes into the repo |
| **A11y / semantic HTML** | Poor; promptable | Poorest; positional export | Poor raw; **cheap to fix** in the same pass |
| **Fit / ROI (our stack)** | Low (niche: no file access) | Moderate (niche: marketing pages, lock-in) | **Highest** — in-editor, no lock-in, reuses our library |

---

## 5. Recommendation

**Use Approach 3 — the Figma Dev Mode MCP driven by our agentic coding tool —
with two responsibilities kept explicitly human.**

Why it wins for *this* team:

1. **It is the only approach that sees both sides.** Screenshot-LLM sees pixels
   and not the file; plugins see the file and not our codebase. The
   MCP-plus-agent loop is the only one with the design *and*
   `tailwind.config.ts`, `components/ui/`, `_tokens.scss` and our naming
   conventions in the same context. The expensive part of design-to-code was
   never "drawing the boxes" — it is *re-expressing the design in our system*.
   Only Approach 3 does that step where the information to do it well lives.

2. **It is the only one that can honour the narrow-MUI convention.** A rule like
   "MUI for `<Skeleton>` and the Emotion SSR cache, hand-rolled Tailwind for
   everything else" cannot be expressed in a screenshot or a plugin export mode.
   It is only legible to a tool that reads the repo. Approach 3 reads the repo.

3. **Cleanup is conversation, not a second tool.** A plugin's export is a
   hand-off — you leave Figma, open the file, and rewrite. The MCP keeps it one
   loop: generate, convert, write to disk, iterate. For a small team, removing a
   tool-switch is real, recurring ROI.

4. **No lock-in, no parallel design system.** The output is plain files in our
   repo, using our tokens. Nothing to rip out later.

Two things AI does not get to own here:

- **The design-token layer.** `tailwind.config.ts` and `_tokens.scss` are
  written and maintained by hand. The MCP *reports* the variable values, but the
  decision of what is a token, what it is named, and that both files stay in
  sync is human-owned. Token drift is invisible until someone notices the brand
  colour is subtly off across half the app.
- **Reusable component vs. duplicated markup.** Every approach, this one
  included, will happily emit the same block twice. Deciding "this is one
  component, rendered N times from data" is an architecture call. The agent
  executes it well once told; it must not be trusted to make it silently.

One thing to keep in mind: for a small, judgement-heavy surface or a genuinely
one-off page, the setup and review overhead isn't worth it — just hand-code it.
Approach 3 earns its keep on app surfaces where the payoff is reuse and
stack-fit.

---

## 6. Hands-on demonstration

I ran **Approach 3** against the booking file, on the frame the brief pointed
at: node **`2:8273`** — the **Payment screen (Stage 3)**.

> Figma URL: `figma.com/design/a39pmRhhEmLM1AhcyELqjJ/Suncani-Hvar---Booking?node-id=2-8273`
> (the `2-8273` in the URL becomes node id `2:8273`).

### The frame

The MCP-retrieved screenshot of node `2:8273` is visible in
`screenshots/A-3.1-pull-design.png` (Step 2, the `get_screenshot` tool
response). The frame shows:

A two-column form (Guest details / Payment method), newsletter + terms
checkboxes, a confirm button, an accepted-cards strip, and a right-hand
**Reservation Summary** sidebar listing one card per room. The sidebar is the
worked example below — it is the most instructive part, because it is the bit
the design draws *twice* and the code should render *once from data* (the
Zustand cart, `useCartStore`).

### The tool / interface

No plugin UI — the "interface" is the MCP server wired into the agent. Setup:

1. A `.mcp.json` at the workspace root declaring the Figma server:
   ```json
   { "mcpServers": { "figma": { "type": "http", "url": "https://mcp.figma.com/mcp" } } }
   ```
2. Reload the editor so the agent picks up the config, then approve the Figma
   **OAuth** prompt in the browser.
3. The agent now has three read tools: `get_metadata` (structure only),
   `get_screenshot`, and `get_design_context` (reference code + tokens +
   assets).

> _In the submitted PDF, the prompts and the MCP tool calls/responses below
> appear as screenshots of the assistant session (see `screenshots/`). The
> verbatim text is reproduced here so a reviewer can audit and re-run them._

**Honest setup note.** This was not friction-free. `.mcp.json` initially sat in
a subfolder while the editor's workspace root was one level up, so the server
never loaded — the agent had *zero* Figma tools and said so rather than
guessing. The fix was to move `.mcp.json` to the actual workspace root and
reload. Worth recording, because "the MCP is connected" is an assumption worth
*verifying* (`/mcp` should list `figma` as connected) before trusting any
output.

### Step 0 — Prime the agent with our conventions

Before any Figma call, the agent is given the codebase context that the design
file cannot carry. In practice this is a project instructions file the agent
reads on every turn — the relevant lines for this task:

```
- App Router, Server Components by default; "use client" only when needed.
- TypeScript strict + noUncheckedIndexedAccess — no any, no non-null !.
- Styling: Tailwind first. Colours/type/spacing come from tailwind.config.ts
  named tokens — never raw hex, never arbitrary values when a token exists.
- MUI is narrow: AppRouterCacheProvider + feedback primitives (<Skeleton>,
  <Alert>, <Chip>, <CircularProgress>). Form controls and buttons use
  components/ui/ (Field, Button, Checkbox, Modal, NumberStepper).
- _tokens.scss mirrors the Tailwind tokens — if one changes, change both.
- Server state -> TanStack Query. Cart/client state -> Zustand (useCartStore).
- Semantic HTML + a11y by default: landmarks, heading levels, label/input.
```

This step is what makes Approach 3 work. Everything below is the agent applying
this context to the MCP output — without it, Approach 3 degrades to a slower
Approach 2.

### Prompts used

**Prompt 1 — verify the connection (Step 1):**

```
Run /mcp and confirm the figma server is connected. If it isn't, stop and tell
me — don't fall back to guessing from a screenshot.
```

**Prompt 2 — pull the design, don't write code yet (Step 2):**

```
The figma MCP is connected. Pull node 2:8273 from the Suncani Hvar Booking
file. First get_metadata for the structure, then a screenshot, then
get_design_context for the Reservation Summary sub-frame. Don't write code
yet — just show me what the design actually contains, and call out anything
that looks duplicated or hard-coded.
```

**Prompt 3 — convert, don't paste (Step 4):**

```
Implement the Reservation Summary as src/components/booking/reservation-summary.tsx.
Convert the MCP reference code into our stack — do not paste it. Constraints:
- This is ONE component. The two room cards in the frame are the same block
  rendered twice — render the room list with .map() over the cart lines from
  useCartStore, not duplicated markup.
- Map every colour to our Tailwind tokens (tailwind.config.ts). No raw hex,
  no arbitrary values: #F3F3F3 -> bg-neutral-100, #5E5E5E -> text-muted, etc.
- Data comes from the Zustand cart store, not hard-coded strings. No "Palace
  Elisabeth" / "2 Apr - 6 Apr 2024" / "€980.00" literals.
- Semantic HTML: <aside> landmark, <ul>/<li> for rooms, <h2>/<h3> headings.
- Strip every data-node-id / data-name attribute.
- Do NOT introduce MUI here — this is not a skeleton. Tailwind only.
```

**Prompt 4 — fidelity & behaviour check (Step 5):**

```
Cross-check against the frame: the grand-total row is 23px, label regular
weight and amount semibold. The room list scrolls but the property header and
the grand total must stay pinned. Confirm the type token and fix the scroll
container. Also confirm _tokens.scss already has every colour you used — if
not, tell me which to add rather than adding them yourself.
```

**Prompt 5 — loading state, the MUI boundary (Step 6, optional follow-up):**

```
The summary depends on cart data that can still be loading. Add a matching
skeleton. Follow the convention in components/booking/skeletons/ — that means
MUI <Skeleton>, since this is a loading placeholder. Match reservation-summary's
layout so there's no shift when real data arrives.
```

### The workflow, step by step

**Step 1 — Scope + verify (human + agent).** Decide *which* frame and what is in
vs. out of scope, then confirm the MCP is actually connected (Prompt 1). The
Payment screen reuses the top bar and stepper already built; the new surface is
the form layout and the summary sidebar.

**Step 2 — Pull the design (agent, MCP).** `get_metadata` first for a cheap
structural map, then `get_screenshot`, then `get_design_context` (Prompt 2).
Reading metadata before code is deliberate — it is small, and it reveals the
component structure (and the duplication) before any code is generated.

**Step 3 — Read the raw output critically (human).** *Before* converting,
inspect what the MCP returned. This is where the duplication and the raw hex get
caught — see "Before / after" below.

**Step 4 — Convert in-context (agent, tight prompt).** One frame at a time.
Prompt 3 names the anti-patterns explicitly — no duplication, no raw hex, no
stray MUI, semantic HTML, data-driven — so the agent *converts* the reference
code into our stack rather than pasting it.

**Step 5 — Fidelity & behaviour pass (human + agent).** Cross-check colour, type
and spacing against the frame; verify behaviour the static design cannot show —
here, that the room list scrolls while the header and grand total stay pinned
(Prompt 4). This step also re-checks the SCSS token mirror.

**Step 6 — States the frame doesn't draw (agent).** A static frame has no
loading or empty state. Prompt 5 adds the skeleton, and is the explicit test of
the narrow-MUI convention — the agent should reach for MUI `<Skeleton>` *here*
and nowhere else.

**Step 7 — Review against the codebase (human).** Does it use our primitives?
Tokens, not hex? Does it read like the rest of `components/booking/`? Is the MUI
boundary respected? This is a normal PR review; the agent may pre-critique its
own diff, a human approves.

### Before / after — the Reservation Summary

**Before — raw `get_design_context` output (excerpt).** Faithful to the pixels,
unfit to ship:

```tsx
export default function ReservationSummery() {
  return (
    <div className="bg-[#f3f3f3] content-stretch flex flex-col gap-[16px] ..."
         data-node-id="2:8444" data-name="Reservation summery">
      ...
      {/* Room card #1 — fully spelled out */}
      <div className="bg-white ..." data-node-id="2:10844">
        <p className="font-['Roboto:SemiBold',sans-serif] ... text-[#1f1f1f]"
           data-node-id="2:10849">
          <span ...>{`Room 1: `}</span><span ...>Deluxe Suite, Sea View</span>
        </p>
        ... €980.00 ... 1.234,80€ ...
      </div>
      {/* Room card #2 — IDENTICAL markup, copy-pasted, different node ids */}
      <div className="bg-white ..." data-node-id="2:10870">
        ... Room 1: Deluxe Suite, Sea View ... €980.00 ... 1.234,80€ ...
      </div>
    </div>
  );
}
```

What is wrong with it, concretely:

- **Duplicated markup.** The two room cards (`2:10844`, `2:10870`) are the same
  block twice. No `.map()`, no data — adding a third room means copy-paste.
- **Raw hex everywhere.** `bg-[#f3f3f3]`, `text-[#1f1f1f]`, `text-[#5e5e5e]` —
  none mapped to our tokens, even though the MCP *separately reported* the names
  (`Neutrals-100: #F3F3F3` …). The names are available; the code ignores them.
- **Non-idiomatic class soup.** `font-['Roboto:SemiBold',sans-serif]`,
  `content-stretch`, `[word-break:break-word]` — not our `font-sans` /
  `font-serif` config, not our `text-eyebrow` / `text-body` / `text-display`
  scale.
- **No semantics.** All `<div>`/`<p>`. No `<aside>`, no `<ul>`/`<li>`, no
  heading levels.
- **Static.** `Palace Elisabeth`, `2 Apr - 6 Apr 2024`, `€980.00` are baked in.
  Even the currency formatting is inconsistent in the design itself
  (`€980.00` vs `1.234,80€`).
- **Litter.** `data-node-id` / `data-name` on every node.
- **Wrong default export + a typo.** `ReservationSummery` carries a layer-name
  misspelling straight into the API surface.

**After — the shipped [`reservation-summary.tsx`](../booking%20app/src/components/booking/reservation-summary.tsx)
(excerpt):**

```tsx
export function ReservationSummary() {
  const stay = useCartStore((state) => state.stay);
  const lines = useCartStore((state) => state.lines);
  if (!stay) return null;

  const total = cartTotal(lines);

  return (
    <aside className="flex max-h-[calc(100dvh-7rem)] flex-col bg-neutral-100 ...">
      <div className="flex shrink-0 flex-col gap-3 p-4">
        <p className="text-eyebrow uppercase ... text-muted">Reservation summary</p>
        <h2 className="text-display font-serif text-ink">{stay.propertyName}</h2>
        ...
      </div>

      <ul className="scrollbar-thin flex flex-1 flex-col gap-3 overflow-y-auto px-4">
        {lines.map((line, index) => (
          <li key={line.lineId} className="flex flex-col gap-3 bg-white p-4">
            <h3 className="text-base text-ink">
              <span className="font-normal">Room {index + 1}: </span>
              <span className="font-semibold">{line.unitName}</span>
            </h3>
            ...
            <span className="text-ink">{formatPrice(line.totalPrice)}</span>
          </li>
        ))}
      </ul>

      <div className="flex shrink-0 items-center justify-between border-t border-line ...">
        <span className="text-[23px] font-normal ... text-black">Total</span>
        <span className="text-[23px] font-semibold ... text-black">
          {formatPrice(total)}
        </span>
      </div>
    </aside>
  );
}
```

**What changed, and why:**

| # | Raw MCP output | Shipped | Why |
| --- | --- | --- | --- |
| 1 | Two room cards as duplicated markup | `lines.map(...)` over the Zustand cart store | One source of truth; N rooms is data, not copy-paste. |
| 2 | `bg-[#f3f3f3]`, `text-[#1f1f1f]`, `text-[#5e5e5e]` | `bg-neutral-100`, `text-ink`, `text-muted` | Tokens, so a brand-colour change is one edit, not a find-replace. |
| 3 | `font-['Roboto:SemiBold',sans-serif]` | `font-serif` / `font-semibold` from config | Idiomatic to our Tailwind setup; survives a font swap. |
| 4 | `<div>`/`<p>` only | `<aside>`, `<ul>`/`<li>`, `<h2>`/`<h3>` | Landmark + list semantics; screen readers get structure. |
| 5 | `Palace Elisabeth`, `€980.00` hard-coded | `stay.propertyName`, `formatPrice(line.totalPrice)` | Driven by real cart state; one shared currency formatter. |
| 6 | Fixed-height stack | `max-h-[calc(100dvh-7rem)]` + scrolling `<ul>`, pinned header/total | Behaviour the static frame can't express — confirmed against intent in Step 5. |
| 7 | No loading state | matching MUI `<Skeleton>` added in Step 6 | The frame draws no loading state; the convention says skeletons use MUI. |
| 8 | `data-node-id` on every node | removed | Build artefacts, not source. |
| 9 | `ReservationSummery` default export | `ReservationSummary` named export | Layer names are not API names; a typo must not leak into the module surface. |

The shipped component is **one** component, **token-driven**, **semantic**, and
**data-bound** through Zustand — none of which the raw output was. The agent did
the typing; the duplication call and the token mapping were human decisions, fed
to it as constraints in Prompt 3.

### What the AI got wrong, missed, or oversimplified

- **Reusable-component blindness.** It will *always* emit duplicated markup for a
  visually-repeated block unless explicitly told otherwise. This never improved
  across runs; it has to be a standing constraint in the prompt.
- **Token mapping is not automatic.** Even though `get_design_context` returns
  the variable names, the *generated code* still uses raw hex. The agent has the
  data to do better and does not, until instructed.
- **No states beyond the happy path.** Loading, empty cart, error — none exist
  in a static frame, so none exist in the output. They are additive human work
  every time (Step 6).
- **Scroll/overflow behaviour guessed wrong.** The frame is a fixed height; the
  raw output froze it. The pinned-header / scrolling-list behaviour had to be
  specified — a static design simply cannot encode it.

### Takeaway

The MCP's value is **not** that its raw output is good — it is not, and the
excerpt above shows it honestly. The value is that the rough output arrives
*next to the codebase*, so converting it into our patterns — our tokens, our
primitives, the narrow-MUI boundary, Zustand-bound data — is one more turn of the
same conversation instead of a separate rewrite in a separate tool. The human
still owns the two calls that decide whether the result is production-quality:
**what is a reusable component**, and **what is a design token**. AI made the
translation fast; it did not make those calls.

---

## 7. Screenshot index

The screenshots in `screenshots/` document the prompts and the tool's responses,
in workflow order:

| File | Step | Shows |
| --- | --- | --- |
| `A-8.figma-design of teh-component.png` | 0 | The booking app running locally — Reservation Summary sidebar with two room lines, used as the reference point for fidelity checks. |
| `A-1-mcp-connection.png` | 1 | Prompt 1 + the agent confirming the Figma MCP server is connected and its tools are available (`mcp__figma__whoami`, `mcp__figma__get_design_context`, etc.). |
| `A-2-verifying-the-figma-design.png` | 2 | Prompt 2 typed into the agent — pulling node `2:8273`, requesting `get_metadata` → `get_screenshot` → `get_design_context` before any code is written. |
| `A-3.1-pull-design.png` | 2 | `get_screenshot` and `get_design_context` tool responses — the raw reference code (`ReservationSummery`, `bg-[#f3f3f3]`, duplicated room cards). |
| `A-3.2-pull-design.png` | 3 | The design-token table extracted by the MCP (`Neutrals-100 → #F3F3F3`, `Medium/Regular/Serif → Playfair Display 23px`, etc.) — the data Prompt 3 uses for token mapping. |
| `A-4.implementation of reservation-summary.png` | 4 | Prompt 3 — the conversion constraints sent to the agent (one component, `.map()` over cart, token mapping, semantic HTML, no raw hex, no MUI). |
| `A-5.fidelity-check.png` | 5 | Prompt 4 — the fidelity and behaviour pass (23px grand-total row, pinned header/total, scroll container, `_tokens.scss` check). |
| `A-3.1.implementing-skeleton-loader.png` | 6 | Prompt 5 — adding the MUI `<Skeleton>` loading state following the `components/booking/skeletons/` convention. |
| `A-17.reservation-summary-locally-result.png` | 7 | The shipped Reservation Summary rendered in the running app — one-room cart, token-driven, data-bound through Zustand. |
