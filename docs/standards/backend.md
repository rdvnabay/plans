# Backend Architecture Rules

This document is the working standard for the PersonalHub backend. It is intentionally based on the .NET runtime and EF Core already used by the solution; new packages require a concrete capability gap and an explicit decision.

## 0. Domain-driven design and use-case shape

- Model the business language before the database schema. Names such as `Book`, `ReadingSession`, `ExamAttempt`, and `VocabularyReview` should express user-visible business concepts.
- Treat each feature as a bounded context: Exams, Library, Sports, Language, Islam, Tech, Goals, and shared Activity. A module owns its aggregates, application requests, and persistence ports.
- An aggregate root is the only entry point for changing invariants within its consistency boundary. Keep related child entities behind the root; use methods such as `Book.RecordReading(...)` instead of setting several fields from a controller.
- Keep domain entities free from EF Core attributes/configuration where practical; configure persistence in Infrastructure. Do not create repositories for every entity automatically—use aggregate-oriented ports.
- Use CQRS at the application boundary: one request type per use case and one handler class per request. Reads are `...Query` + `...QueryHandler`; state changes are `...Command` + `...CommandHandler`.
- Keep each use case's request and handler together in its use-case folder; folder, file and namespace placement follows `docs/backend-module-standard.md`. A handler exposes one `HandleAsync` operation. Use FluentValidation validators for request rules; keep DTOs free of validation attributes. Keep domain invariants in the Domain model.
- API controllers dispatch to handlers and translate results to HTTP. Avoid multi-purpose `*Service` classes that collect unrelated use cases.
- Do not add a custom mediator/dispatcher unless it materially reduces repeated transport wiring. Prefer direct handler injection by ASP.NET Core DI; this keeps control flow discoverable without cloning MediatR.
- For a workflow spanning aggregates, define its transaction boundary in the application use case and keep invariants inside each aggregate. Use domain events only when a real decoupling need exists.

## Naming conventions

- Projects and namespaces use PascalCase and the namespace always equals the project name plus folder path (`PersonalHub.Domain.<Module>`, `PersonalHub.Application.Modules.<Module>...`); see `docs/backend-module-standard.md`.
- Types and public members use PascalCase; parameters and locals use camelCase; private fields use `_camelCase`; constants use PascalCase.
- Interfaces use `I` + role (`IBookRepository`, `IRequestHandler`). Async I/O methods end in `Async` and accept a final optional `CancellationToken`.
- Commands use imperative `CreateBookCommand`, `RecordReadingCommand`; queries use `GetBookByIdQuery`, `ListBooksQuery`; handlers use the full request name plus `Handler`.
- Validators use `<RequestName>Validator`; domain events use a past-tense business fact (`ReadingSessionRecorded`). DTOs use `Request`/`Response` at the HTTP boundary or clear domain-specific names; persistence entities are not suffixed `Dto`.
- Avoid vague names (`Manager`, `Helper`, `Processor`, `Data`, `Common`), unexplained abbreviations, redundant suffixes, and names that merely repeat the containing namespace.
- One use case per handler class and one public top-level type per source file. Where each type lives (use-case folders, `Contracts/`, `Abstractions/`, validators, Domain and Infrastructure folders) is defined only in `docs/backend-module-standard.md`.
- Remove unreachable endpoints, unused DTOs, dead private methods, commented-out implementations, and duplicate abstractions when their last use is removed. Before deleting a public route, search both frontend clients and external integration contracts.

## 1. Architecture and dependency direction

PersonalHub is a modular monolith. Modules share one deployable process and database, but each owns its use cases, contracts, and persistence boundary.

```text
PersonalHub.Api -> PersonalHub.Application -> PersonalHub.Domain
PersonalHub.Infrastructure -> PersonalHub.Application -> PersonalHub.Domain
```

- `PersonalHub.Domain` contains domain entities, value types, enums, and business invariants. It references no other project.
- `PersonalHub.Application` contains use cases, application services, request/response contracts, and persistence ports. It may depend on Domain, never Infrastructure or Api.
- `PersonalHub.Infrastructure` implements application ports with EF Core, SQL Server, file systems, external services, and other adapters. It may depend on Application and Domain.
- `PersonalHub.Api` is the composition and transport layer: HTTP routing, authentication, request validation, serialization, and dependency registration. It may depend on Application and Infrastructure.
- Composition happens at the API boundary. Each project owns its registrations through a small `AddPersonalHub...` extension.

## 2. Module boundaries

- Keep each feature cohesive: Exams, Books, Sports, Language, Islam, Tech, Goals, and shared Activity/Dashboard.
- A module owns its use cases, data contracts, and repository ports. Group new code by module before introducing generic cross-module frameworks.
- A module must not query another module's `DbSet`, repository implementation, or tables directly.
- Cross-module actions use an explicit application port or a small domain/application event. Keep synchronous workflows explicit; do not introduce a message bus until asynchronous delivery or independent module deployment is required.
- Shared activity is a documented integration boundary, not a reason for every module to depend on every other module.

## 3. SOLID, DRY, and KISS

- **SRP:** a class has one reason to change. Controllers translate HTTP; one handler executes one use case; repositories persist/query; aggregates enforce domain rules.
- **OCP:** extend through cohesive module services and focused interfaces. Avoid speculative plugin frameworks and deep inheritance.
- **LSP:** implementations of a port preserve its documented behavior, including null/not-found, ordering, cancellation, and persistence guarantees.
- **ISP:** keep interfaces small and use-case oriented. Do not expose a universal repository or a single interface containing unrelated module operations.
- **DIP:** application code depends on ports and domain types, not EF Core, SQL, HTTP, or concrete adapters.
- **DRY:** remove duplicated policy and transformations when they represent the same rule. Similar-looking code with different business meaning may remain separate.
- **KISS:** prefer straight-line code, explicit control flow, and built-in .NET features. Add an abstraction only when it removes real duplication or isolates a volatile boundary.
- Avoid static service locators, hidden global state, unnecessary generic base classes, and one-line wrappers that add no policy.

## 4. HTTP and validation

- Controllers stay thin: bind inputs, call one use case, and return an intentional HTTP result.
- Use typed DTOs for API input/output; never bind persistence entities directly.
- Put request validation in focused FluentValidation validator classes next to the type they validate (placement: `docs/backend-module-standard.md`). Keep business invariants in the Domain model. Do not put validation attributes on DTOs or duplicate the same rule in multiple layers.
- Use one consistent error contract (Problem Details) and centralized exception mapping. Do not repeat try/catch for every not-found case.
- Pass `CancellationToken` from controller through service and repository to EF Core for all I/O.
- Use correct status semantics: `201 Created` for creation, `204 No Content` for deletion without a body, and `404` for missing resources.

## 5. Persistence and consistency

- EF Core stays inside Infrastructure. Read queries use `AsNoTracking` unless tracking is needed; apply filters, sorting, and pagination in SQL before materializing.
- Prefer focused query methods and projections over loading whole tables for analytics. Do not expose `IQueryable` outside Infrastructure.
- Repository methods use consistent async/cancellation conventions. Avoid `Update(entity)` for an entity already loaded and tracked; change its fields and save tracked changes.
- Choose one transaction boundary per use case. If a workflow changes multiple records, make its atomicity explicit; repositories should not each commit a partial business operation.
- Every database schema change uses a reviewed EF Core migration; application startup never calls `EnsureCreated` or applies migrations. Development curriculum seeding is separate from schema creation and runs only after the database is prepared.
- Database constraints and indexes reinforce, but do not replace, application invariants.

## 6. Identity, ownership, and time

- Every user-owned query and mutation is scoped by an authenticated user identifier obtained from the request principal, never a caller-controlled query string or hard-coded `demo_user`.
- Until authentication exists, `demo_user` is a development adapter only and must not be treated as a security boundary.
- Store instants in UTC (`DateTimeOffset` preferred for new contracts). Keep date-only concepts as `DateOnly` or an explicit date value. Convert to the user's configured time zone only at presentation and calendar-boundary calculations.
- Inject `TimeProvider` for time-dependent use cases so time rules are explicit and deterministic.

## 7. Naming, mapping, and dependencies

- Use descriptive, consistent names and one language per public API surface. Avoid abbreviated names except common terms (`Id`, `Dto`, `UTC`).
- Map domain entities to response DTOs explicitly with constructors or small module-local mapping methods. No AutoMapper is required for the current model size.
- Use direct constructor injection and built-in `Microsoft.Extensions.DependencyInjection`. No MediatR is required while explicit application services keep workflows easy to trace.
- Add a package only when its maintenance, license, security posture, and material benefit are understood. Prefer .NET/EF Core built-ins or a small custom implementation for narrow requirements.

## 8. Observability and delivery

- Use structured logs with useful identifiers; never log secrets, credentials, or sensitive personal data.
- Health checks report actual dependency state. Do not return a hard-coded database vendor/version as proof of connectivity.
- Configuration and secrets come from configuration providers/environment/secret stores. Fail at startup with a clear message for required missing configuration.
- Keep nullable reference types enabled and treat warnings as defects. Avoid committing build outputs or generated `bin`/`obj` content.
- Each change should include focused automated coverage for changed business behavior when the repository test harness is available, plus a build. This rule applies to future implementation work; it does not imply tests were added in this review.

## 9. Current migration policy

Apply these rules incrementally. Do not rewrite stable modules just to make folders look uniform; the module-by-module phases in `docs/backend-module-standard.md` §9 are the planned exception. New code follows this standard immediately; old code is changed when touched or when a concrete correctness, security, or operability issue is found. Keep API behavior and data compatibility explicit during every move.

## 10. Incremental DDD adoption

- The Budget module is the first migrated vertical slice: `BudgetEntry` owns its creation and revision rules, the module owns `IBudgetRepository`, and create/update are separate commands and handlers. SQL persistence remains an Infrastructure adapter; HTTP contracts and routes stay stable.
- For each next module, first identify its bounded context, aggregate roots, invariants, and cross-module dependencies. Migrate one use case at a time, retain existing routes and data, and only change schema through a reviewed migration when the domain model requires it.
- Prefer modules with active changes or concrete correctness/security risk. Do not perform namespace-only moves outside the phases in `docs/backend-module-standard.md` §9, and do not introduce value objects/events without a business rule that benefits from them.
- Books, Sports, Budget, Language, Islam, Exams, Tech, UserPreferences, StudySessions, Goals, Dashboard, and Export now use per-use-case handlers in the migrated paths. Exams uses separate curriculum, summary, and analytics query handlers plus subject/topic command handlers; Tech uses a roadmap query and separate topic, resource, project, and study-session command handlers. `TechPhase` owns topic lifecycle/status changes, while `TechTopic` owns its resource changes. Goals uses its `Goal` aggregate and module-owned repository/contracts. UserPreferences accesses Identity through a module-owned application port implemented in Infrastructure. StudySessions owns session list and create use cases; its repository remains a shared Activity port under `Modules/Activity`, used by cross-module read models and study-session use cases. Export owns its response contracts and escapes CSV fields consistently. Legacy exam and tech services have been removed.
