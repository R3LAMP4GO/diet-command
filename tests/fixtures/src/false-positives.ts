// === FALSE POSITIVES — none of these should be reported ===

// FP1: Framework-required interface (Express middleware pattern)
import { Request, Response, NextFunction } from "express";
export interface Middleware {
  handle(req: Request, res: Response, next: NextFunction): void;
}

// FP2: Thin layer doing cross-cutting concern (auth + logging)
export class AuthenticatedUserService {
  constructor(
    private repo: UserRepository,
    private auth: AuthService,
    private logger: Logger,
  ) {}

  async findById(id: string, token: string) {
    this.logger.info(`Finding user ${id}`);
    await this.auth.verify(token);
    return this.repo.findById(id);
  }
  // NOT passthrough — adds auth + logging
}

// FP3: Env-var config (inherently variable even if 1 deployment)
const config = {
  dbHost: process.env.DB_HOST ?? "localhost",
  dbPort: parseInt(process.env.DB_PORT ?? "5432"),
  apiKey: process.env.API_KEY!,
};

// FP4: Library abstraction for external consumers
export interface StorageProvider {
  upload(file: Buffer, key: string): Promise<string>;
  download(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
}
// This is a public SDK — multiple implementations exist in consumer codebases

// FP5: Genuinely complex domain logic
function calculateTax(
  income: number,
  filingStatus: string,
  deductions: Deduction[],
  credits: Credit[],
  state: string,
  dependents: number,
  capitalGains: number,
): number {
  // Tax calculation genuinely needs all these params
  // This is domain complexity, not accidental complexity
  return 0;
}

// FP6: Test doubles
export class MockUserRepository implements IUserRepository {
  private users: User[] = [];
  async findById(id: string) {
    return this.users.find((u) => u.id === id)!;
  }
  async findAll() {
    return this.users;
  }
  async save(user: User) {
    this.users.push(user);
  }
  async delete(id: string) {
    this.users = this.users.filter((u) => u.id !== id);
  }
}

// FP7: Known tech debt with TODO
// TODO: Refactor this — currently a god object, will split in v2
export class LegacyOrderProcessor {
  // Many methods but acknowledged tech debt
}

// FP8: Deep inheritance from framework (Angular component hierarchy)
// Angular requires: Component -> OnInit -> OnDestroy chain via framework
class BaseComponent implements OnInit, OnDestroy {
  ngOnInit() {}
  ngOnDestroy() {}
}
class LayoutComponent extends BaseComponent {
  layout = "grid";
}
class PageComponent extends LayoutComponent {
  title = "";
}
class DashboardComponent extends PageComponent {
  widgets: Widget[] = [];
}
// DIT=4 but framework-driven, not over-engineering

// FP9: Fluent builder API — message chain is by design
class QueryBuilder {
  select(fields: string[]) { return this; }
  where(condition: string) { return this; }
  orderBy(field: string) { return this; }
  limit(n: number) { return this; }
}
const query = new QueryBuilder().select(["*"]).where("active=true").orderBy("name").limit(10);
// 4-deep chain but it's a fluent API — that's the intended usage pattern

// FP10: High fan-out in app entry point / composition root
function main() {
  const db = createDatabase();
  const cache = createCache();
  const logger = createLogger();
  const auth = createAuth();
  const server = createServer();
  const metrics = createMetrics();
  const scheduler = createScheduler();
  const queue = createQueue();
  // Composition roots SHOULD have high fan-out — that's their job
}
