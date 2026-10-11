# Backend Architecture Review

Review date: 2026-10-11

## Summary

The solution already has a useful project split (`Domain`, `Application`, `Infrastructure`, `Api`) and SQL/InMemory adapters. It is a sound starting point for a modular monolith, but its actual dependency direction did not match the names: use-case services lived in Infrastructure, while modules and cross-module persistence responsibilities were not consistently isolated. This review establishes the rules in [backend-architecture.md](backend-architecture.md) and begins correcting the project dependency direction without adding a mediator or mapping package.

## Findings

### Critical before real multi-user release

- **Caller-controlled ownership identity:** controllers use `userId=demo_user` query defaults. This is acceptable only as a local demo; it is not authentication or tenant isolation. Every read/update/delete must be scoped by the authenticated principal before multi-user use.
- **Inconsistent ownership constraints:** several `GetById`/update/delete repository methods accept only an entity ID. For example, goal lookup and mutation paths do not consistently include `UserId`. Once identity is introduced, ownership must be enforced in the persistence predicate and application use case.

### High priority architecture and correctness

- **Application services were placed in Infrastructure:** all nine use-case services depended on application ports and domain types, not infrastructure details. They are now under `PersonalHub.Application/Services`; Infrastructure is being narrowed to adapters.
- **One application port lived in an adapter folder:** `IGoalRepository` was declared in `Infrastructure/Repositories/InMemoryGoalRepository.cs`, and `GoalService` imported the Infrastructure namespace. The port now lives in `Application/Interfaces` and both SQL and in-memory adapters implement it.
- **Use cases are grouped into multi-operation services:** service classes expose several unrelated query/command methods and have no explicit per-request validator boundary. Adopt one request + handler per operation, with a handler exposing only `HandleAsync`; direct ASP.NET Core DI is preferred over adding a mediator package. Migration should be by module to keep routes and persistence semantics reviewable.
- **Composition was centralized in `Program.cs`:** service/repository mapping and SQL configuration were mixed into the host startup. Registrations are now grouped by layer through extension methods.
- **Persistence commits inside repositories:** each repository method calls `SaveChangesAsync`. A workflow writing both a module record and the shared activity record can persist one half if the second write fails. Move commit ownership to a use-case/unit-of-work boundary when changing these workflows; do not add a generic transaction framework prematurely.
- **Cross-module writes are implicit:** Sports, Books, Language, Islam, Tech, and Exams write shared `StudySession` activity records directly. Document the shared Activity integration port and make multi-record consistency explicit.
- **Initialization runs before the host starts:** `Program.cs` calls `EnsureCreated`/seeding at startup. This makes schema lifecycle opaque and can fail every app startup when SQL Server is unavailable. Replace production startup initialization with EF migrations/deployment and keep demo seeding explicitly development-only.
- **Health response is hard-coded:** `/health` reports a fixed SQL Server version and `status=ok` without checking database connectivity. Use framework health checks and report actual dependencies.
- **Error handling and validation vary by controller:** some actions repeat try/catch for `KeyNotFoundException`, others allow it to escape; validation and status codes are hand-built and inconsistent. Centralize exception-to-ProblemDetails mapping and keep business validation in the application/domain.

### Medium priority maintainability and performance

- **Layering and module layout are mostly horizontal:** contracts and interfaces are grouped by type and modules have service classes, but the module ownership boundary is not yet enforced by folders or dependency rules. Introduce feature folders gradually, starting with new work.
- **Cancellation tokens are inconsistent:** several services and repositories do not accept or forward cancellation tokens. Make the full HTTP-to-EF call chain cancellable.
- **Queries materialize broad data sets:** analytics services often fetch all user records then group/filter in memory. Push filtering, aggregation, and projection into EF Core for growing datasets.
- **Mapping is explicit but scattered:** direct DTO construction is easy to audit and adequate at current scale. Consolidate only repeated module-specific projections; do not add AutoMapper.
- **Time rules are implicit:** `DateTime.UtcNow` is repeated and calendar/date grouping is based on server UTC. Inject `TimeProvider` and adopt explicit UTC instants versus user-local date boundaries as features are updated.
- **No backend tests were found in the inspected solution paths.** Add focused unit/integration coverage when the test project and database strategy are established; this review did not add or run tests.

## Changes made in this review

- Moved nine application service implementations from Infrastructure into `PersonalHub.Application/Services` and changed their namespaces.
- Added layer-owned registration extensions for Application services and Infrastructure persistence adapters.
- Simplified API startup to call those registration extensions.
- Added the ruleset in [backend-architecture.md](backend-architecture.md).
- Did not add MediatR, AutoMapper, or another package.
- Converted Dashboard and Export reads, all Goal and Book use cases, and all Sports use cases into per-request query/command handler classes under feature folders. Controllers inject only the handler for the endpoint. The remaining Exams, Islam, Language, and Tech multi-operation services are documented as the next module-by-module migration batch; they stay functional while being migrated.
- Added DataAnnotations for Goal and Sports request DTOs, and turned `Goal` and `SportSession` into aggregates that validate their invariant-bearing state through domain methods. Persistence seeding now uses those domain creation methods.
- Scoped Goal and Sport session lookup/delete methods by user id at the repository boundary, closing the existing cross-user identifier lookup/delete gap for those aggregates.
- Removed the unused Sports comparison page, endpoint, API-client method, and DTOs together.

## Naming and dead-code review

- Naming rules for commands, queries, handlers, validators, aggregates, and files are now defined in the ruleset.
- Removed the unused Sports comparison UI, API route, client method, DTOs, and service logic together; it had no in-repository callers after the comparison view was removed. External consumers of this local API route, if any, will need to stop calling it.
- Other unused routes/types need a usage search across API, web client, and docs before removal. The existing source tree does not have analyzer-based dead-code detection.

## Recommended sequence

1. Establish a reliable local SQL Server connection and EF migration workflow; remove production `EnsureCreated`/seed-on-start behavior.
2. Add authenticated identity and enforce user ownership in every repository predicate and mutation.
3. Define a shared Activity application port and an explicit transaction boundary for cross-module writes.
4. Standardize Problem Details, validation, cancellation propagation, and actual health checks.
5. Add focused tests and architecture checks, then optimize analytics queries with projections/aggregates.
6. Introduce feature folders incrementally; avoid a large mechanical rewrite.
