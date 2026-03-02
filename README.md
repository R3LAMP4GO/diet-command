# /diet - The Over-Engineering Detector

> _"Your code doesn't need a mass. It needs a diet."_

A [Claude Code](https://docs.anthropic.com/en/docs/claude-code) slash command that hunts down over-engineered code with the precision of a calorie counter at a buffet.

```
   Before /diet                          After /diet
  ┌─────────────┐                     ┌─────────────┐
  │ Controller  │                     │             │
  │      │      │                     │   Just the  │
  │  Service    │                     │   function  │
  │      │      │                     │             │
  │  Repository │                     └─────────────┘
  │      │      │                        12 lines
  │   Mapper    │
  │      │      │
  │    DTO      │
  │      │      │
  │   Entity    │
  │      │      │
  │  Database   │
  └─────────────┘
    847 lines
```

## What it catches

Four agents. Four categories. Zero tolerance for unnecessary `AbstractSingletonProxyFactoryBean`.

```
┌──────────────────────────────────────────────────────────┐
│                    /diet scan                             │
│                                                          │
│  ┌─────────┐  ┌─────────┐  ┌──────────┐  ┌──────────┐  │
│  │ Agent 1 │  │ Agent 2 │  │ Agent 3  │  │ Agent 4  │  │
│  │ PHANTOM │  │  YAGNI  │  │PASSTHRU  │  │ TANGLED  │  │
│  └────┬────┘  └────┬────┘  └────┬─────┘  └────┬─────┘  │
│       │            │            │              │         │
│       ▼            ▼            ▼              ▼         │
│  1-impl        Never-used   Zero-logic    God objects   │
│  interfaces    features     layers        & spaghetti   │
└──────────────────────────────────────────────────────────┘
```

### PHANTOM - Abstractions haunting your codebase

Things that add indirection but never actual polymorphism.

```
  The Promise:                    The Reality:

  IUserRepo ─┬─ PostgresRepo     IUserRepo ── PostgresRepo
              ├─ MongoRepo                     (that's it)
              ├─ RedisRepo                     (forever)
              └─ MockRepo                      (you promised)
```

**Detects:** Single-impl interfaces, single-type factories, forwarding wrappers (>50% delegation), single-child ABCs, abstraction tax (wrapper > wrapped LOC), shallow modules (Ousterhout), deep inheritance (DIT >= 5), lazy classes (<3 methods), naming signals (`*Manager` with 2 methods)

### YAGNI - You Aren't Gonna Need It (but you built it anyway)

Code written for a future that never arrived.

```
  Feature Flags:       Config Options:      Plugin System:

  if (true) {          timeout: 5000  ─┐    ┌──────────┐
    // always this     retries: 3     │    │ register │ ← never called
  }                    mode: "prod"   │    │ execute  │ ← runs 0 plugins
  // never that        cache: true  ──┘    └──────────┘
                       ↑ same everywhere    Total plugins: 0
```

**Detects:** Never-toggled flags, never-overridden config, uncaught custom errors, always-same params, unused extensibility, premature memoization, pass-through variables (Ousterhout), strategy-with-1-strategy

### PASSTHROUGH - Layers that do literally nothing

The architectural equivalent of a "security guard" who just waves everyone through.

```
  Request                           Request
     │                                 │
     ▼                                 │
  Controller ── "I'll handle this"     │
     │                                 │
     ▼                                 │
  Service ──── "Ask my friend"         │  (after /diet)
     │                                 │
     ▼                                 │
  Repository ─ "One sec..."            │
     │                                 │
     ▼                                 ▼
  Database ─── "Here's your data"   Database
```

**Detects:** Forwarding service layers, 1:1 pub/sub, always-same DI bindings, single-caller helpers, mapper classes, message chains (3+ deep, Fowler), feature spread (>7 files for CRUD)

### TANGLED - Measurably excessive complexity

When your function signature needs a scroll bar.

```
  createReport(                     createReport(config: ReportConfig)
    title: string,
    author: string,                 ┌─ ReportConfig ─┐
    date: Date,                     │  title          │
    format: string,        ──►      │  author         │
    includeCharts: boolean,         │  date           │
    includeSummary: boolean,        │  ...            │
    maxPages: number,               └─────────────────┘
    watermark: string,
  )

  8 params                          1 param
```

**Detects** (with thresholds from SonarQube, ESLint, Pylint cross-tool consensus):

| What | Threshold | Source |
|------|-----------|--------|
| Function params | >= 6 | Pylint R0913 |
| God objects | >= 15 methods OR >= 10 fields | CodeBoarding, roam-code |
| Nesting depth | >= 4 levels | ESLint max-depth, wemake WPS220 |
| Boolean sprawl | >= 3 boolean params | Industry consensus |
| Fan-out | > 7 distinct calls | Miller's number |
| Cyclomatic complexity | > 10 | NIST, SonarQube, Radon |
| Type gymnastics | >= 3 generic nesting | Practical limit |
| Impossible catches | any | Common sense |

## How it works

```
  ┌─────────────────────────────────────────┐
  │            Agent Workflow                │
  │                                         │
  │  1. IDENTIFY  ──  Glob/Grep patterns    │
  │       │                                 │
  │  2. MEASURE   ──  Count usages/impls    │
  │       │                                 │
  │  3. VALIDATE  ──  Check exemptions      │
  │       │                                 │
  │  4. REPORT    ──  Evidence + Method     │
  │                                         │
  │  Can't measure it? Don't report it.     │
  └─────────────────────────────────────────┘
```

Every finding requires **grep-verified evidence**. No vibes. No "I think this could be simpler." Show the numbers or shut up.

## What it WON'T flag (false-positive prevention)

```
  ┌──────────────────────────────────────────────────┐
  │                 EXEMPTION SHIELD                  │
  │                                                   │
  │  ✗ Framework-required interfaces (Express, DI)    │
  │  ✗ Cross-cutting concerns (auth, logging, cache)  │
  │  ✗ Public SDK abstractions                        │
  │  ✗ Environment variable config                    │
  │  ✗ Genuine domain complexity (tax calc, etc)      │
  │  ✗ Test doubles / mocks                           │
  │  ✗ TODO/FIXME acknowledged debt                   │
  │  ✗ Fluent APIs (chain-by-design)                  │
  │  ✗ Composition roots (high fan-out is their job)  │
  │  ✗ Anything /candy or /carrot already covers      │
  │                                                   │
  └──────────────────────────────────────────────────┘
```

## The Trilogy

`/diet` completes a three-command health check:

```
  ┌───────────┐    ┌───────────┐    ┌───────────┐
  │  /candy   │    │  /carrot  │    │   /diet   │
  │           │    │           │    │           │
  │  Dead     │    │ Outdated  │    │ Over-     │
  │  Broken   │    │ Deprecated│    │ engineered│
  │  Dangerous│    │ Incorrect │    │ Bloated   │
  │           │    │           │    │           │
  │ "Harmful" │    │  "Stale"  │    │  "Fat"    │
  └───────────┘    └───────────┘    └───────────┘
       ▲                ▲                ▲
       │                │                │
       └────── Run all three ────────────┘
              for a full checkup
```

## Install

Copy `commands/diet.md` to `~/.claude/commands/diet.md`:

```bash
cp commands/diet.md ~/.claude/commands/diet.md
```

Then in any project:

```
/diet
```

## Test suite

The `tests/` directory contains a deliberately over-engineered TypeScript fixture with:
- **30 planted true positives** across all 4 categories
- **10 planted false positives** that should NOT be reported
- **EXPECTED.md** with a checkbox scorecard

```
Pass criteria: 25+ / 30 true positives, 0-2 / 10 false positives
Last test run: 29/30 TP, 0/10 FP ✓
```

The one miss (L7: feature spread) was a fixture design issue — imports pointed to nonexistent files. The prompt works; the test was incomplete.

```bash
cd tests/fixtures
# run /diet in Claude Code and check against EXPECTED.md
```

## Research backing

Patterns sourced from:

- **Ousterhout** — _A Philosophy of Software Design_ (shallow modules, pass-through variables)
- **Fowler** — _Refactoring_ (middle man, message chains, speculative generality, lazy class)
- **Beck** — _XP Explained_ (YAGNI origins)
- **SonarQube** — Cognitive complexity, cyclomatic complexity thresholds
- **ESLint/Pylint/wemake** — max-params, max-depth, max-methods defaults
- **NDepend** — DIT, fan-in/fan-out, Zone of Uselessness
- **CodeClimate** — argument-count, method-complexity, nested-control-flow
- **roam-code** — God class detection (>30 methods OR >1000 LOC)

## Output format

```
[PHANTOM/YAGNI/PASSTHROUGH/TANGLED] file:line - What it is
Evidence: [concrete measurement]
Method: [how you measured — grep command, count, etc.]
Simplify: [specific action — inline, merge, flatten, delete]
Saves: [estimated lines/files eliminated]
```

## License

MIT

## Contributing

Found an over-engineering pattern we missed? Open an issue. But please — don't over-engineer the PR.
