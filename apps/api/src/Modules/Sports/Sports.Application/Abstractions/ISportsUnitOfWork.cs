namespace PersonalHub.Modules.Sports.Application.Abstractions;

public interface ISportsUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
