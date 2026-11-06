namespace PersonalHub.Modules.Health.Application.Abstractions;

public interface IHealthUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
