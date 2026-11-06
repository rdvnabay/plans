using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Domain;
using PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence;

namespace PersonalHub.Modules.RecurringPlans.Infrastructure.Repositories;

internal sealed class SqlRecurringPlanRepository(RecurringPlansDbContext context) : IRecurringPlanRepository
{
    public async Task<IReadOnlyList<RecurringPlan>> ListAsync(
        string userId,
        CancellationToken cancellationToken = default) =>
        await context.RecurringPlans
            .AsNoTracking()
            .Where(plan => plan.UserId == userId)
            .OrderBy(plan => plan.StartDate)
            .ThenBy(plan => plan.Start)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<RecurringPlan>> ListActiveOnAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken = default) =>
        await context.RecurringPlans
            .AsNoTracking()
            .Where(plan => plan.UserId == userId && plan.StartDate <= date && (plan.EndDate == null || plan.EndDate >= date))
            .ToListAsync(cancellationToken);

    public Task<RecurringPlan?> GetAsync(
        string userId,
        RecurringPlanId id,
        CancellationToken cancellationToken = default) =>
        context.RecurringPlans.FirstOrDefaultAsync(
            plan => plan.UserId == userId && plan.Id == id,
            cancellationToken);

    public Task<bool> ExistsAsync(
        RecurringPlanId id,
        CancellationToken cancellationToken = default) =>
        context.RecurringPlans.AnyAsync(
            plan => plan.Id == id,
            cancellationToken);

    public void Add(RecurringPlan plan) => context.RecurringPlans.Add(plan);

    public void Remove(RecurringPlan plan) => context.RecurringPlans.Remove(plan);
}
