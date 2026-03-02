// === PHANTOM ABSTRACTIONS (should all be caught) ===

// P1: Interface with exactly 1 implementation
export interface IUserRepository {
  findById(id: string): Promise<User>;
  findAll(): Promise<User[]>;
  save(user: User): Promise<void>;
  delete(id: string): Promise<void>;
}

export class PostgresUserRepository implements IUserRepository {
  async findById(id: string): Promise<User> {
    return db.query("SELECT * FROM users WHERE id = $1", [id]);
  }
  async findAll(): Promise<User[]> {
    return db.query("SELECT * FROM users");
  }
  async save(user: User): Promise<void> {
    await db.query("INSERT INTO users ...", [user]);
  }
  async delete(id: string): Promise<void> {
    await db.query("DELETE FROM users WHERE id = $1", [id]);
  }
}

// P2: Factory that only ever creates one type
export class NotificationFactory {
  create(type: string): Notification {
    // Only EmailNotification exists
    return new EmailNotification();
  }
}

// Every call site:
const n1 = new NotificationFactory().create("email");
const n2 = new NotificationFactory().create("email");
const n3 = new NotificationFactory().create("email");

// P3: Wrapper that only forwards
export class ApiClient {
  private http: HttpClient;
  constructor(http: HttpClient) {
    this.http = http;
  }
  get(url: string) {
    return this.http.get(url);
  }
  post(url: string, body: any) {
    return this.http.post(url, body);
  }
  put(url: string, body: any) {
    return this.http.put(url, body);
  }
  delete(url: string) {
    return this.http.delete(url);
  }
}

// P4: Abstract base class with 1 child
export abstract class BaseProcessor {
  abstract process(data: any): any;
  abstract validate(data: any): boolean;

  run(data: any) {
    if (this.validate(data)) {
      return this.process(data);
    }
    throw new Error("Invalid data");
  }
}

export class CsvProcessor extends BaseProcessor {
  process(data: any) {
    return data.split(",");
  }
  validate(data: any) {
    return typeof data === "string";
  }
}
// CsvProcessor is the ONLY subclass of BaseProcessor

// P5: Abstraction tax — wrapper has more code than what it wraps
export class ConfigManager {
  private config: Record<string, string>;
  private validators: Map<string, (v: string) => boolean>;
  private listeners: Map<string, ((v: string) => void)[]>;

  constructor() {
    this.config = {};
    this.validators = new Map();
    this.listeners = new Map();
  }

  get(key: string): string | undefined {
    return this.config[key]; // just a Record lookup
  }

  set(key: string, value: string): void {
    this.config[key] = value; // just a Record assignment
  }

  // validators and listeners are never used anywhere
}

// P6: Shallow module — many public methods, trivial implementations (Ousterhout)
export class StringUtils {
  capitalize(s: string) { return s[0].toUpperCase() + s.slice(1); }
  lowercase(s: string) { return s.toLowerCase(); }
  uppercase(s: string) { return s.toUpperCase(); }
  trim(s: string) { return s.trim(); }
  reverse(s: string) { return s.split("").reverse().join(""); }
  isEmpty(s: string) { return s.length === 0; }
  contains(s: string, sub: string) { return s.includes(sub); }
  // 7 public methods, each is a 1-liner wrapping a built-in — class adds no value
}

// P7: Deep inheritance chain (DIT = 5)
class Animal {}
class Mammal extends Animal {}
class Carnivore extends Mammal {}
class Feline extends Carnivore {}
class DomesticCat extends Feline {}
// DomesticCat has DIT=5, intermediate classes add no behavior

// P8: Lazy class — too small to justify its existence
export class IdGenerator {
  generate(): string {
    return Math.random().toString(36).slice(2);
  }
}
// 1 method, 1 line of logic — should just be a function

// P9: Naming signal — *Manager with <3 methods
export class SessionManager {
  getSession(id: string) { return sessions.get(id); }
  deleteSession(id: string) { sessions.delete(id); }
  // "Manager" implies complex lifecycle; reality is 2 Map operations
}
