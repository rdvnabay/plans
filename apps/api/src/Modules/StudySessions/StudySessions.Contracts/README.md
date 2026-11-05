# StudySessions.Contracts

This project is the stable cross-module boundary for activity data. It intentionally has no project or framework references.

## Consumer-to-port mapping

| Consumer | Contract port | Responsibility |
| --- | --- | --- |
| Books.Infrastructure | `IBookReadingSessionStore` | Read, create, update, and remove book reading activity |
| Exams.Infrastructure | `IStudySessionActivityReader` | Read exam activity records and map them to exam-owned models |
| Islam.Infrastructure | `IStudySessionActivityReader`, `IStudySessionActivityWriter` | Read Islam activity and add activity records |
| Sports.Infrastructure | `IStudySessionActivityWriter` | Add, synchronize, and remove the daily activity mirror of a sport session |
| Tech.Infrastructure | `IStudySessionActivityReader`, `IStudySessionActivityWriter` | Read and add technology activity |
| Goals.Application | `IStudySessionGoalProgressReader` | Read the minimal session facts used by goal progress calculations |
| Host.Api dashboard | `IStudySessionDashboardReader` | Read dashboard aggregates, recent activity, and trend records |
| Host.Api export | `IStudySessionExportReader` | Read activity records for export |
| Languages.Infrastructure | `IStudySessionActivityReader`, `IStudySessionActivityWriter` | Read and write language activity |

## Persistence and transaction ownership

The infrastructure adapter uses the existing shared `PersonalHubDbContext`. Contract write methods only add, update, or remove tracked entities. They do not call `SaveChanges`; the caller's existing `IUnitOfWork` remains responsible for committing the shared transaction.

## Boundary rules

- Do not expose `StudySession`, module Application commands/queries, repositories, EF Core, `DbContext`, or `IQueryable` from this project.
- Keep contracts consumer-oriented and narrow. Do not consolidate them into a broad repository abstraction.
- Keep HTTP routes, response JSON, database tables, and migrations independent of these internal contracts.
- Consumer infrastructure migrations are tracked separately; this issue establishes the contracts and provider adapter.
