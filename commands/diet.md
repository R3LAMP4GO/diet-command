---
name: diet
description: Detect over-engineered code — phantom abstractions, YAGNI violations, needless layers, and complexity debt
---

Find over-engineering in this codebase. Spawn 4 explore agents in parallel using the Agent tool (subagent_type: Explore), each focusing on one category. Adapt searches to THIS project's stack.

**SCOPE: Each agent ONLY reports findings in its own category. Ignore patterns belonging to other agents.**

**CRITICAL: No assumptions. Every finding requires grep-verified measurement or it gets skipped.**

## Agent Workflow (all agents follow this)

1. **Identify** — Glob/Grep to locate code matching your category's patterns
2. **Measure** — Use Grep to count usages, implementations, call sites, param values
3. **Validate** — Check finding against exemption rules below; discard if exempt
4. **Report** — Include concrete numbers in Evidence field

## Agent 1 — Phantom Abstractions [PHANTOM]

Indirection without polymorphism. Report when abstraction adds indirection but no actual flexibility.

- **Single-implementation interfaces**: Grep for interface/trait/protocol, count implementors. Flag if count == 1.
- **Single-type factories**: Factory/builder that always returns the same concrete type. Grep factory method body for conditionals — if 0 branches, flag it.
- **Forwarding wrappers**: Class where >50% of methods delegate to an inner object with no added logic (Middle Man smell, Fowler). Count delegation vs real methods.
- **Single-child abstract classes**: ABC/abstract class with 1 subclass. Grep for `extends`/`implements`/`:` references.
- **Abstraction tax**: Wrapper has MORE lines of code than the thing it wraps. Compare LOC.
- **Shallow modules** (Ousterhout): High public API surface, tiny implementation. Class with many public methods but <5 LOC per method average.
- **Deep inheritance** (DIT >= 5): Trace `extends`/`inherits` chains. Flag depth >= 5 (excluding framework base classes).
- **Lazy classes**: Class with <3 non-trivial methods AND <50 LOC. Should be a function or inlined.
- **Naming signals**: Classes named `*Manager`, `*Handler`, `*Helper`, `*Util` with <3 methods — name promises more than class delivers.

## Agent 2 — YAGNI & Gold Plating [YAGNI]

Code/config/extensibility that is never actually varied or exercised.

- **Never-toggled flags**: Grep all usages of feature flags/booleans. If always same value across all sites, flag it.
- **Never-overridden config**: Config params where every call site uses the default. Grep all call sites, count distinct values.
- **Uncaught custom errors**: Custom error/exception types that are never caught specifically — every catch uses generic `catch(e)`.
- **Always-same params**: Function params that receive the same value at every call site. Grep all invocations, count distinct argument values.
- **Unused extensibility**: Plugin systems with 0 plugins, event emitters with 0 listeners, hook registries with 0 hooks. Grep for `register`/`on`/`subscribe` — if 0 calls, flag it.
- **Premature optimization**: Memoizing trivially cheap operations (string concat, property lookups, simple math). Caching results of pure functions with negligible cost.
- **Pass-through variables** (Ousterhout): Param added to function signature solely to forward to a callee — never read/written directly in the function body.
- **Strategy with 1 strategy**: Strategy/policy pattern where only 1 concrete strategy is ever instantiated. Count implementations.

## Agent 3 — Needless Layers [PASSTHROUGH]

Layers that add zero logic — pure forwarding. A finding here means removing the layer changes nothing.

- **Pass-through service layers**: Service/repository that just calls the next layer with identical args. Zero auth, validation, transformation, or error handling added.
- **1:1 pub/sub**: EventEmitter/observer where 1 publisher always has exactly 1 subscriber. Could be a direct function call.
- **Always-same DI bindings**: Container bindings that always resolve to the same concrete type, never swapped, no test overrides.
- **Single-caller helpers**: Function/method called from exactly 1 place. Grep call sites — if count == 1 AND function is <5 LOC, inline it.
- **Mapper/converter classes**: Classes with only static `toX`/`fromX` methods, each called from 1 place. Should be inline transformations.
- **Message chains** (Fowler): Method chains 3+ deep (`a.getB().getC().getD()`). Grep for `\.\w+\(.*\)\.\w+\(.*\)\.\w+\(` patterns. Signal of over-decomposed object graph.
- **Feature spread**: A single simple operation (CRUD, config read, log write) that touches >7 files through delegation layers. Trace one operation's call chain and count files visited.

## Agent 4 — Complexity Debt [TANGLED]

Measurably excessive complexity. Every finding needs an actual count.

| Pattern | Threshold | How to Measure |
|---------|-----------|---------------|
| Function params | >= 6 | Count params in signature |
| God objects | >= 15 methods OR >= 10 fields | Count `def`/`function`/method declarations + field declarations |
| Nesting depth | >= 4 levels | Count indentation levels of control flow keywords |
| Boolean sprawl | >= 3 boolean params | Count `boolean`/`bool` typed params |
| Function length | > 100 lines | Count lines from signature to closing brace/dedent |
| Fan-out | > 7 distinct calls | Count distinct function/method calls within a function body |
| Impossible catches | any | Try/catch around code that provably cannot throw |
| Type gymnastics | >= 3 generic nesting levels | Count `<` depth in type expressions. Flag conditional types used only once |
| Cyclomatic complexity | > 10 per function | Count `if/elif/for/while/case/&&/\|\|/catch/?:` in function body |

## Exemptions — Do NOT Report

Even if thresholds are met, skip if ANY of these apply:

1. **Framework-required** — DI conventions, trait derives, protocol conformance, decorator patterns required by the framework
2. **Cross-cutting concern** — Layer adds auth, logging, caching, validation, metrics, or error handling (even if thin)
3. **External consumers** — Library/SDK abstractions designed for use outside this codebase
4. **Env-var config** — `process.env`/`os.environ`/env-var resolution (inherently variable per deployment)
5. **Domain complexity** — Business logic that genuinely requires the complexity (tax rules, financial calcs, protocol implementations)
6. **Test infrastructure** — Test doubles, mocks, fixtures, test helpers
7. **Acknowledged debt** — Code with TODO/FIXME indicating known issues
8. **Covered elsewhere** — Dead/broken/dangerous → `/candy`. Outdated/deprecated → `/carrot`

## Output Format

For each finding:
```
[PHANTOM/YAGNI/PASSTHROUGH/TANGLED] file:line - What it is
Evidence: [concrete measurement, e.g. "1 implementation", "called from 1 site", "always passed `true`"]
Method: [how you measured, e.g. "grep 'implements IFoo' — 1 result", "counted 8 params in signature"]
Simplify: [specific action — inline, merge, flatten, delete]
Saves: [estimated lines/files eliminated]
```

Group findings by category. Sort by savings (highest first).

Finding nothing is a valid outcome. Well-sized code doesn't need a diet.
