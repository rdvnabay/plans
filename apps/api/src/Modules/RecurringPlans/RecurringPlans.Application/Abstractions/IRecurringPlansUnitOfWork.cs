namespace PersonalHub.Modules.RecurringPlans.Application.Abstractions;

public interface IRecurringPlansUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
