namespace PersonalHub.Modules.Goals.Application.Abstractions;

public interface IGoalsUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
