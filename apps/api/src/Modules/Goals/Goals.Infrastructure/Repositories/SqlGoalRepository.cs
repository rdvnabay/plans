using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Goals;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Domain.Goals.Abstractions;
using PersonalHub.Modules.Goals.Application.Abstractions;

namespace PersonalHub.Modules.Goals.Infrastructure.Repositories;

internal sealed class SqlGoalRepository(PersonalHubDbContext context) : IGoalRepository, IGoalAggregateRepository
{
    public async Task<List<Goal>> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.Goals
            .AsNoTracking()
            .Where(g => g.UserId == userId)
            .OrderByDescending(g => g.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<Goal?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default) =>
        context.Goals.FirstOrDefaultAsync(goal => goal.Id == id && goal.UserId == userId, cancellationToken);

    public Task<Goal?> GetTrackedByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default) =>
        context.Goals.FirstOrDefaultAsync(goal => goal.Id == id && goal.UserId == userId, cancellationToken);

    public void Add(Goal goal) => context.Goals.Add(goal);

    public void Remove(Goal goal) => context.Goals.Remove(goal);
}
