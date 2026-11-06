namespace PersonalHub.Modules.StudySessions.Application.Abstractions;

public interface IStudySessionsUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
