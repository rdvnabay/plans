using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Goals;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.Goals.Infrastructure.Persistence;

namespace PersonalHub.Modules.Goals.Infrastructure.Repositories;

internal sealed class SqlGoalRepository(GoalsDbContext context) : IGoalRepository, IGoalAggregateRepository
{
    public async Task<List<Goal>> GetByUserIdAsync(
        string userId,
        CancellationToken cancellationToken = default) =>
        await context.Goals
            .AsNoTracking()
            .Where(g => g.UserId == userId)
            .OrderByDescending(g => g.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<Goal?> GetByIdAsync(
        GoalId id,
        string userId,
        CancellationToken cancellationToken = default) =>
        context.Goals
            .AsNoTracking()
            .FirstOrDefaultAsync(
                goal => goal.Id == id && goal.UserId == userId,
                cancellationToken);

    public Task<Goal?> GetTrackedByIdAsync(
        GoalId id,
        string userId,
        CancellationToken cancellationToken = default) =>
        context.Goals.FirstOrDefaultAsync(
            goal => goal.Id == id && goal.UserId == userId,
            cancellationToken);

    public void Add(
        Goal goal) => context.Goals.Add(goal);

    public void Remove(
        Goal goal) => context.Goals.Remove(goal);
}
