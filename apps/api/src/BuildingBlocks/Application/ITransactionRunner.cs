namespace PersonalHub.BuildingBlocks.Application;

/// <summary>
/// Runs several write statements atomically, e.g. an <c>ExecuteUpdate</c> together with
/// <see cref="IUnitOfWork.SaveChangesAsync"/>. A single save is already atomic and needs no runner (ADR 0008).
/// </summary>
public interface ITransactionRunner
{
    Task ExecuteAsync(Func<CancellationToken, Task> operation, CancellationToken cancellationToken = default);
}
