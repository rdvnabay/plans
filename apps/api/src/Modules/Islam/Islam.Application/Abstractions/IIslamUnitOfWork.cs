namespace PersonalHub.Modules.Islam.Application.Abstractions;

public interface IIslamUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
