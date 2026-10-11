# Backend Architecture Review

Review date: 2026-10-11

## Summary

The solution already has a useful project split (`Domain`, `Application`, `Infrastructure`, `Api`) and SQL/InMemory adapters. It is a sound starting point for a modular monolith, but its actual dependency direction did not match the names: use-case services lived in Infrastructure, while modules and cross-module persistence responsibilities were not consistently isolated. This review establishes the rules in [backend-architecture.md](backend-architecture.md) and begins correcting the project dependency direction without adding a mediator or mapping package.

## Findings

### Critical before real multi-user release

- **Caller-controlled ownership identity (first slice implemented):** controllers now derive IDs from authenticated Identity bearer-token claims; MVC controller endpoints use a fallback authorization policy, and `userId` query parameters were removed. Books, Goals, Sports, sessions, export, dashboard, and personal module routes use the current principal.
- **Ownership constraints (partially implemented):** Language card mutations, Islam note deletion, Goal/Sport session lookup/delete, and Tech project delete are owner-scoped in repositories. Audit every remaining ID-based repository operation before calling multi-user isolation complete. Shared Tech progress remains global and needs a per-user progress model.
- **Sprint 1 is still open:** the current guest option deliberately maps to shared `demo_user` data in Development/Testing. Do not use it as private multi-user storage. Tech progress ownership, first-admin bootstrap, remaining ID-based ownership audit, deployment auth configuration, and isolation regression coverage remain outstanding.

#### Sprint 1 identity migration inventory (11 October 2026)

ASP.NET Core Identity first-party bearer auth is now configured with EF stores, registration/login/refresh endpoints, password rules, lockout, and auth-route rate limiting. Existing MVC controllers are protected by the fallback policy and derive current IDs from the authenticated principal. The next ownership audit must cover every repository method that accepts an entity ID but no owner ID.

| Area | Current identity / ownership path | Required Sprint 1 change |
|---|---|---|
| Books, Goals, Sports | Principal ID passed through owner-filtered handlers | Audit remaining ID-based repository calls; core flows are scoped |
| Sessions, Dashboard, Export | Principal ID flows through handlers and persistence | Add isolation checks in tests in Sprint 3 |
| Islam, Languages | Notes/cards now use owner IDs for mutations | Audit all repository methods; add cross-user regression checks |
| Tech | Principal ID is used for projects/sessions; shared roadmap progress remains global | Add per-user topic/resource progress model; admin-only shared-content mutations |
| Exams | Personal summary uses principal; subject/topic definitions are shared | CRUD is Administrator-only; define secure first-admin provisioning |

Implementation gate: the initial vertical slice is in place, but multi-user rollout remains incomplete until the ownership audit, first-admin bootstrap, legacy `demo_user` data transfer decision, persistent production Data Protection keys, email verification/recovery, and cross-user regression coverage are addressed. `TransferLegacyDemoData.sql` and `GrantPersonalHubAdministrator.sql` are explicit one-time scripts; database changes are tracked in the roadmap. Guest sessions share a single demo identity and can modify its data.

### High priority architecture and correctness

- **Application services were placed in Infrastructure:** all nine use-case services depended on application ports and domain types, not infrastructure details. They are now under `PersonalHub.Application/Services`; Infrastructure is being narrowed to adapters.
- **One application port lived in an adapter folder:** `IGoalRepository` was declared in `Infrastructure/Repositories/InMemoryGoalRepository.cs`, and `GoalService` imported the Infrastructure namespace. The port now lives in `Application/Interfaces` and both SQL and in-memory adapters implement it.
- **Use cases are grouped into multi-operation services:** service classes expose several unrelated query/command methods and have no explicit per-request validator boundary. Adopt one request + handler per operation, with a handler exposing only `HandleAsync`; direct ASP.NET Core DI is preferred over adding a mediator package. Migration should be by module to keep routes and persistence semantics reviewable.
- **Composition was centralized in `Program.cs`:** service/repository mapping and SQL configuration were mixed into the host startup. Registrations are now grouped by layer through extension methods.
- **Persistence commits inside repositories:** each repository method calls `SaveChangesAsync`. A workflow writing both a module record and the shared activity record can persist one half if the second write fails. Move commit ownership to a use-case/unit-of-work boundary when changing these workflows; do not add a generic transaction framework prematurely.
- **Cross-module writes are implicit:** Sports, Books, Language, Islam, Tech, and Exams write shared `StudySession` activity records directly. Document the shared Activity integration port and make multi-record consistency explicit.
- **Initialization runs before the host starts (partially addressed):** schema creation was removed from startup and `InitialSchema` was generated. Development curriculum seeding remains. The migration has not been applied; the existing-database schema/adoption path must be reviewed and rehearsed before production rollout.
- **Health response was hard-coded (addressed):** `/health/live` reports process liveness and `/health/ready` checks SQL Server connectivity. Readiness returns unhealthy when the database cannot be reached.
- **CORS was unrestricted (addressed):** the wildcard policy was replaced with configured origins and a limited method/header set. Production deployments must supply their actual frontend origins.
- **Error handling and validation vary by controller (partially addressed):** global exception-to-ProblemDetails mapping and FluentValidation integration now exist. Remaining controller-specific `try/catch` and hand-built response paths should be removed incrementally as endpoints are migrated.

### Medium priority maintainability and performance

- **Layering and module layout are mostly horizontal:** contracts and interfaces are grouped by type and modules have service classes, but the module ownership boundary is not yet enforced by folders or dependency rules. Introduce feature folders gradually, starting with new work.
- **Cancellation tokens are inconsistent:** several services and repositories do not accept or forward cancellation tokens. Make the full HTTP-to-EF call chain cancellable.
- **Queries materialize broad data sets:** analytics services often fetch all user records then group/filter in memory. Push filtering, aggregation, and projection into EF Core for growing datasets.
- **Mapping is explicit but scattered:** direct DTO construction is easy to audit and adequate at current scale. Consolidate only repeated module-specific projections; do not add AutoMapper.
- **Time rules (preference and migration complete):** stored instants remain UTC; Dashboard, exam analytics, goal periods, sports calendar/summary, and Islam review intervals use each account's IANA zone through `PersonalHubTime`. Settings can read/update the preference and `Europe/Istanbul` is the DB default. The `AddUserTimeZonePreference` migration is applied to the local DB and verified. Vocabulary due/SM-2 scheduling remains UTC.
- **Cross-module write atomicity (first slice complete):** `ITransactionRunner`/EF implementation now encloses book progress + Activity + optional note; sport session + Activity + optional record; and Islam Activity + optional note. Extend the audit to any future multi-aggregate write paths; current repository `SaveChangesAsync` calls participate in the ambient context transaction.
- **No backend tests were found in the inspected solution paths.** Add focused unit/integration coverage when the test project and database strategy are established; this review did not add or run tests.

## Changes made in this review

- Moved nine application service implementations from Infrastructure into `PersonalHub.Application/Services` and changed their namespaces.
- Added layer-owned registration extensions for Application services and Infrastructure persistence adapters.
- Simplified API startup to call those registration extensions.
- Added the ruleset in [backend-architecture.md](backend-architecture.md).
- Added the product and engineering sprint roadmap in [product-and-engineering-roadmap.md](product-and-engineering-roadmap.md), including current security blockers, performance practices, product opportunities, and acceptance criteria.
- Did not add MediatR, AutoMapper, or another package.
- Converted Dashboard and Export reads, all Goal and Book use cases, and all Sports use cases into per-request query/command handler classes under feature folders. Controllers inject only the handler for the endpoint. The remaining Exams, Islam, Language, and Tech multi-operation services are documented as the next module-by-module migration batch; they stay functional while being migrated.
- `Goal` and `SportSession` are modeled with domain methods for invariant-bearing state. Request validation is handled through FluentValidation; DTO validation attributes are not part of the current standard.
- Scoped Goal and Sport session lookup/delete methods by user id at the repository boundary, closing the existing cross-user identifier lookup/delete gap for those aggregates.
- Removed the unused Sports comparison page, endpoint, API-client method, and DTOs together.

## Naming and dead-code review

- Naming rules for commands, queries, handlers, validators, aggregates, and files are now defined in the ruleset.
- Removed the unused Sports comparison UI, API route, client method, DTOs, and service logic together; it had no in-repository callers after the comparison view was removed. External consumers of this local API route, if any, will need to stop calling it.
- Other unused routes/types need a usage search across API, web client, and docs before removal. The existing source tree does not have analyzer-based dead-code detection.

## Recommended sequence

1. Finish Sprint 1 ownership: move Tech progress to per-user records, audit all ID-based repository operations, and add isolation regression coverage.
2. Complete deployment identity setup: first-admin bootstrap, production Data Protection/HTTPS settings, and account verification/recovery decisions.
3. Define a shared Activity application port and an explicit transaction boundary for cross-module writes.
4. Finish timezone standardization with a persisted user preference; current `Europe/Istanbul` behavior is the transitional default.
5. Finish cancellation propagation and remove remaining endpoint-specific error handling; actual readiness health checks and validation Problem Details are now in place.
6. Add focused tests and architecture checks, then optimize analytics queries with projections/aggregates.
7. Introduce feature folders incrementally; avoid a large mechanical rewrite.
