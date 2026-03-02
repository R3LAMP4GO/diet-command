// === YAGNI & GOLD PLATING (should all be caught) ===

// Y1: Feature flag never toggled — always true
const ENABLE_NEW_DASHBOARD = true;
// grep shows: only ever checked as `if (ENABLE_NEW_DASHBOARD)`, never set to false

function renderDashboard() {
  if (ENABLE_NEW_DASHBOARD) {
    return renderNewDashboard();
  }
  return renderOldDashboard(); // dead path
}

// Y2: Config option never overridden
const DEFAULT_CONFIG = {
  maxRetries: 3,
  timeout: 5000,
  batchSize: 100,
  enableMetrics: false,  // never changed by any caller
  logLevel: "info",       // never changed by any caller
};

function createClient(config = DEFAULT_CONFIG) {
  // every call site: createClient() — no args passed, ever
  return new Client(config);
}

createClient();
createClient();
createClient();

// Y3: Custom error types never caught specifically
export class UserNotFoundError extends Error {
  constructor(id: string) {
    super(`User ${id} not found`);
    this.name = "UserNotFoundError";
  }
}
export class UserValidationError extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = "UserValidationError";
  }
}
// All catch blocks just catch (Error) — never catch UserNotFoundError specifically
try {
  findUser("123");
} catch (e) {
  console.error(e); // generic catch
}

// Y4: Param always the same value across all call sites
function processData(data: any[], format: string, verbose: boolean) {
  // ...
}
processData(items1, "json", false);
processData(items2, "json", false);
processData(items3, "json", false);
// format is ALWAYS "json", verbose is ALWAYS false

// Y5: Unused extensibility — plugin system with 0 plugins
export class PluginManager {
  private plugins: Plugin[] = [];

  register(plugin: Plugin) {
    this.plugins.push(plugin);
  }

  execute() {
    for (const p of this.plugins) {
      p.run();
    }
  }
}
// register() is never called anywhere in the codebase

// Y6: Pass-through variable — param exists only to forward to callee
function sendNotification(userId: string, message: string, channel: string) {
  const user = getUser(userId);
  // `channel` is never read here — only forwarded
  return deliverMessage(user.email, message, channel);
}

// Y7: Strategy with 1 strategy
interface SortStrategy {
  sort(items: any[]): any[];
}
class QuickSortStrategy implements SortStrategy {
  sort(items: any[]) { return items.sort(); }
}
// QuickSortStrategy is the ONLY implementation of SortStrategy
function sortItems(items: any[], strategy: SortStrategy = new QuickSortStrategy()) {
  return strategy.sort(items);
}
sortItems(data1);
sortItems(data2);
// Always uses QuickSortStrategy — strategy pattern with 1 strategy

// Y8: Premature optimization — memoizing a cheap operation
const nameCache = new Map<string, string>();
function formatDisplayName(first: string, last: string): string {
  const key = `${first}-${last}`;
  if (nameCache.has(key)) {
    return nameCache.get(key)!;
  }
  const result = `${first} ${last}`; // string concatenation — trivially cheap
  nameCache.set(key, result);
  return result;
}
