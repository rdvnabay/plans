namespace PersonalHub.BuildingBlocks.Application;

/// <summary>
/// The single save point of a use case: writes every tracked change in one database transaction.
/// Command handlers call it once, at the end; repositories never save (ADR 0008).
/// </summary>
public interface IUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
