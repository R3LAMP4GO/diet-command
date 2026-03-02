// === NEEDLESS LAYERS (should all be caught) ===

// L1: Service layer that just forwards to repository
export class UserService {
  constructor(private repo: UserRepository) {}

  findById(id: string) {
    return this.repo.findById(id);
  }
  findAll() {
    return this.repo.findAll();
  }
  save(user: User) {
    return this.repo.save(user);
  }
  delete(id: string) {
    return this.repo.delete(id);
  }
  // No business logic, no validation, no auth checks — pure passthrough
}

// L2: 1:1 pub/sub — one publisher, one subscriber
import { EventEmitter } from "events";
const orderEvents = new EventEmitter();

// Only publisher:
function placeOrder(order: Order) {
  saveOrder(order);
  orderEvents.emit("orderPlaced", order);
}

// Only subscriber:
orderEvents.on("orderPlaced", (order: Order) => {
  sendConfirmationEmail(order);
});
// Could just call sendConfirmationEmail(order) directly in placeOrder()

// L3: Helper called from exactly 1 place
function extractUserEmail(user: User): string {
  return user.profile?.email ?? user.email ?? "unknown";
}
// Only used here:
function notifyUser(user: User) {
  const email = extractUserEmail(user);
  sendEmail(email, "Hello!");
}

// L4: Mapper class that could be a function
export class UserDtoMapper {
  static toDto(user: User): UserDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
    };
  }
  static fromDto(dto: UserDto): User {
    return {
      id: dto.id,
      name: dto.name,
      email: dto.email,
    };
  }
}
// toDto called from 1 place, fromDto called from 1 place

// L5: DI binding always resolves to same type
export function configureContainer(container: Container) {
  container.bind<ILogger>(TYPES.Logger).to(ConsoleLogger);
  container.bind<ICache>(TYPES.Cache).to(RedisCache);
  container.bind<IMailer>(TYPES.Mailer).to(SmtpMailer);
  // Every binding is 1:1, never swapped, no test overrides
}

// L6: Message chain — 3+ deep method chaining
function getOrderCustomerCity(order: Order): string {
  return order.getCustomer().getAddress().getCity().getName();
  // 4 chained calls — over-decomposed object graph
}

// L7: Feature spread — simple operation touches many files/layers
// This represents a pattern where a single "get user" operation goes through:
//   controller.ts -> validator.ts -> userService.ts -> userRepository.ts
//   -> userMapper.ts -> userDto.ts -> userEntity.ts -> databaseClient.ts
// 8 files for a simple lookup. Simulated here:
import { UserController } from "./layers/controller";
import { UserValidator } from "./layers/validator";
import { UserServiceLayer } from "./layers/service";
import { UserRepositoryLayer } from "./layers/repository";
import { UserMapperLayer } from "./layers/mapper";
import { UserDtoLayer } from "./layers/dto";
import { UserEntityLayer } from "./layers/entity";
import { DatabaseClientLayer } from "./layers/database";
// Each layer just calls the next one — 8 files for CRUD
