namespace PersonalHub.Modules.Tech.Application.Abstractions;

public interface ITechUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
