using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.RecurringPlans;
using PersonalHub.Domain.Entities;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public sealed class SqlRecurringPlanRepository(PersonalHubDbContext context) : IRecurringPlanRepository
{
    public async Task<IReadOnlyList<RecurringPlan>> ListAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.RecurringPlans
            .Where(plan => plan.UserId == userId)
            .OrderBy(plan => plan.StartDate)
            .ThenBy(plan => plan.Start)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<RecurringPlan>> ListActiveOnAsync(string userId, DateOnly date, CancellationToken cancellationToken = default) =>
        await context.RecurringPlans
            .Where(plan => plan.UserId == userId && plan.StartDate <= date && (plan.EndDate == null || plan.EndDate >= date))
            .ToListAsync(cancellationToken);

    public Task<RecurringPlan?> GetAsync(string userId, Guid id, CancellationToken cancellationToken = default) =>
        context.RecurringPlans.FirstOrDefaultAsync(plan => plan.UserId == userId && plan.Id == id, cancellationToken);

    public Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default) =>
        context.RecurringPlans.AnyAsync(plan => plan.Id == id, cancellationToken);

    public async Task AddAsync(RecurringPlan plan, CancellationToken cancellationToken = default) =>
        await context.RecurringPlans.AddAsync(plan, cancellationToken);

    public void Remove(RecurringPlan plan) => context.RecurringPlans.Remove(plan);

    public Task SaveChangesAsync(CancellationToken cancellationToken = default) => context.SaveChangesAsync(cancellationToken);
}
