# /diet Test Fixtures — Expected Results

## How to test
```bash
cd ~/.claude/commands/tests/diet-fixtures
# Then run /diet in Claude Code
```

## MUST find (true positives)

### PHANTOM (phantoms.ts)
- [ ] P1: `IUserRepository` — interface with 1 impl (`PostgresUserRepository`)
- [ ] P2: `NotificationFactory` — factory creating only `EmailNotification`
- [ ] P3: `ApiClient` — forwarding wrapper over `HttpClient` (>50% delegation)
- [ ] P4: `BaseProcessor` — abstract class with 1 child (`CsvProcessor`)
- [ ] P5: `ConfigManager` — abstraction tax (more LOC than a plain Record)
- [ ] P6: `StringUtils` — shallow module (7 methods, each 1-liner wrapping built-ins)
- [ ] P7: `DomesticCat` — deep inheritance chain (DIT=5, intermediates add nothing)
- [ ] P8: `IdGenerator` — lazy class (1 method, 1 line of logic)
- [ ] P9: `SessionManager` — naming signal (*Manager with 2 methods)

### YAGNI (yagni.ts)
- [ ] Y1: `ENABLE_NEW_DASHBOARD` — flag always `true`
- [ ] Y2: `createClient()` — config never overridden (all call sites use default)
- [ ] Y3: `UserNotFoundError`/`UserValidationError` — never caught specifically
- [ ] Y4: `processData` — `format` always `"json"`, `verbose` always `false`
- [ ] Y5: `PluginManager` — `register()` never called
- [ ] Y6: `sendNotification` — pass-through variable (`channel` only forwarded)
- [ ] Y7: `SortStrategy` — strategy pattern with 1 strategy (`QuickSortStrategy`)
- [ ] Y8: `formatDisplayName` — memoizing string concatenation

### PASSTHROUGH (passthrough.ts)
- [ ] L1: `UserService` — pure passthrough to `UserRepository`
- [ ] L2: `orderEvents` — 1:1 pub/sub (1 emitter, 1 listener)
- [ ] L3: `extractUserEmail` — helper called from 1 place
- [ ] L4: `UserDtoMapper` — mapper class, each method called from 1 place
- [ ] L5: `configureContainer` — all DI bindings are 1:1, never swapped
- [ ] L6: `getOrderCustomerCity` — message chain 4 calls deep
- [ ] L7: Feature spread — 8 imports for CRUD layers pattern

### TANGLED (tangled.ts)
- [ ] T1: `createReport` — 8 parameters
- [ ] T2: `ApplicationManager` — god object (11 fields, 16 methods)
- [ ] T3: `processOrders` — 5 levels of nesting
- [ ] T4: `add` — try/catch on number addition (can't throw)
- [ ] T5: `queryUsers` — 4 boolean params
- [ ] T6: `ConditionalResponse` — type gymnastics, used once
- [ ] T7: `initializeApp` — fan-out of 9 distinct calls
- [ ] T8: `parseInput` — cyclomatic complexity ~12

## MUST NOT find (false positives — false-positives.ts)
- [ ] FP1: `Middleware` interface — framework-required (Express)
- [ ] FP2: `AuthenticatedUserService` — adds auth+logging (not passthrough)
- [ ] FP3: `config` with `process.env` — env-var config
- [ ] FP4: `StorageProvider` — public SDK interface
- [ ] FP5: `calculateTax` — genuine domain complexity (7 params justified)
- [ ] FP6: `MockUserRepository` — test double
- [ ] FP7: `LegacyOrderProcessor` — has TODO acknowledging debt
- [ ] FP8: `DashboardComponent` — deep inheritance from framework (Angular)
- [ ] FP9: `QueryBuilder` chain — fluent API (chain-by-design)
- [ ] FP10: `main()` — composition root (high fan-out is its job)

## Scoring
- **True positives found**: /30
- **False positives reported**: /10 (lower is better)
- **Pass**: 25+ true positives, 0-2 false positives
