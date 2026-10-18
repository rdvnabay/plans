namespace PersonalHub.Application.Abstractions;

/// <summary>Runs a group of persistence operations atomically when the adapter supports transactions.</summary>
public interface ITransactionRunner
{
    Task ExecuteAsync(Func<CancellationToken, Task> operation, CancellationToken cancellationToken = default);
}
