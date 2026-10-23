namespace PersonalHub.Modules.Budget.Application.Abstractions;

internal interface IBudgetUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
