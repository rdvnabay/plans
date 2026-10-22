using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Domain.Goals;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Goals;

public sealed class SqlGoalRepository(PersonalHubDbContext context) : IGoalRepository
{
    public async Task<List<Goal>> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.Goals
            .AsNoTracking()
            .Where(g => g.UserId == userId)
            .OrderByDescending(g => g.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<Goal?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default) =>
        context.Goals.FirstOrDefaultAsync(goal => goal.Id == id && goal.UserId == userId, cancellationToken);

    public void Add(Goal goal) => context.Goals.Add(goal);

    public void Remove(Goal goal) => context.Goals.Remove(goal);
}
