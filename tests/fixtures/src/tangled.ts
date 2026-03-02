// === COMPLEXITY DEBT (should all be caught) ===

// T1: Function with 8 parameters
export function createReport(
  title: string,
  author: string,
  date: Date,
  format: string,
  includeCharts: boolean,
  includeSummary: boolean,
  maxPages: number,
  watermark: string,
): Report {
  // ...
  return {} as Report;
}

// T2: God object — class with too many responsibilities
export class ApplicationManager {
  private db: Database;
  private cache: Cache;
  private logger: Logger;
  private config: Config;
  private mailer: Mailer;
  private queue: Queue;
  private metrics: Metrics;
  private auth: Auth;
  private storage: Storage;
  private scheduler: Scheduler;
  private validator: Validator;

  initializeDatabase() { /* ... */ }
  initializeCache() { /* ... */ }
  initializeLogger() { /* ... */ }
  sendEmail(to: string, body: string) { /* ... */ }
  enqueueJob(job: Job) { /* ... */ }
  authenticate(token: string) { /* ... */ }
  uploadFile(file: File) { /* ... */ }
  scheduleTask(task: Task) { /* ... */ }
  validateInput(input: any) { /* ... */ }
  recordMetric(name: string, value: number) { /* ... */ }
  clearCache(key: string) { /* ... */ }
  getConfig(key: string) { /* ... */ }
  runMigrations() { /* ... */ }
  healthCheck() { /* ... */ }
  shutdown() { /* ... */ }
  restart() { /* ... */ }
}

// T3: 5 levels of nesting
function processOrders(orders: Order[]) {
  for (const order of orders) {
    if (order.status === "pending") {
      for (const item of order.items) {
        if (item.quantity > 0) {
          for (const discount of item.discounts) {
            if (discount.isActive) {
              if (discount.type === "percentage") {
                item.price *= 1 - discount.value / 100;
              }
            }
          }
        }
      }
    }
  }
}

// T4: Try/catch catching impossible exception
function add(a: number, b: number): number {
  try {
    return a + b;
  } catch (e) {
    // number addition cannot throw
    console.error("Failed to add numbers", e);
    return 0;
  }
}

// T5: Boolean parameter sprawl
function queryUsers(
  includeDeleted: boolean,
  includeInactive: boolean,
  includeAdmin: boolean,
  sortAscending: boolean,
) {
  // ...
}
queryUsers(false, false, true, true);
queryUsers(true, false, false, true);

// T6: Type gymnastics — excessive generic nesting
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends Array<infer U>
    ? Array<DeepPartial<U>>
    : T[P] extends ReadonlyArray<infer U>
    ? ReadonlyArray<DeepPartial<U>>
    : T[P] extends object
    ? DeepPartial<T[P]>
    : T[P];
};

type ConditionalResponse<T, E> = T extends Array<infer U>
  ? { data: U[]; pagination: Pagination }
  : T extends object
  ? { data: T; meta: E }
  : { value: T };

// Used exactly once:
type UserResponse = ConditionalResponse<User, UserMeta>;
// Could just be: type UserResponse = { data: User; meta: UserMeta }

// T7: High fan-out — function calls 9 distinct functions
function initializeApp() {
  loadConfig();
  connectDatabase();
  setupCache();
  registerRoutes();
  startMetrics();
  initializeLogger();
  setupAuth();
  loadPlugins();
  warmupCaches();
  // 9 distinct call targets — orchestrator doing too much
}

// T8: High cyclomatic complexity (>10 branches)
function parseInput(input: string, mode: string): any {
  if (mode === "json") {
    if (input.startsWith("{")) {
      return JSON.parse(input);
    } else if (input.startsWith("[")) {
      return JSON.parse(input);
    } else {
      return null;
    }
  } else if (mode === "csv") {
    if (input.includes(",")) {
      return input.split(",");
    } else if (input.includes("\t")) {
      return input.split("\t");
    } else {
      return [input];
    }
  } else if (mode === "xml") {
    if (input.startsWith("<")) {
      return parseXml(input);
    } else {
      return null;
    }
  } else if (mode === "yaml") {
    return parseYaml(input);
  } else {
    throw new Error(`Unknown mode: ${mode}`);
  }
  // 11 branches — cyclomatic complexity ~12
}
