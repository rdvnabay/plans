using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Domain.Goals;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Goals;

public class SqlGoalRepository : IGoalRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlGoalRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<List<Goal>> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.Goals
            .Where(g => g.UserId == userId)
            .OrderByDescending(g => g.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<Goal?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default) =>
        _context.Goals.FirstOrDefaultAsync(goal => goal.Id == id && goal.UserId == userId, cancellationToken);

    public async Task AddAsync(Goal goal, CancellationToken cancellationToken = default)
    {
        await _context.Goals.AddAsync(goal, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(Goal goal, CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        var existing = await _context.Goals.FirstOrDefaultAsync(g => g.Id == id && g.UserId == userId, cancellationToken);
        if (existing != null)
        {
            _context.Goals.Remove(existing);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}
