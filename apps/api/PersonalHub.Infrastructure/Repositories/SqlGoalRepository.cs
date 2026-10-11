using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Entities;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public class SqlGoalRepository : IGoalRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlGoalRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<List<Goal>> GetByUserIdAsync(string userId)
    {
        return await _context.Goals
            .Where(g => g.UserId == userId)
            .OrderByDescending(g => g.CreatedAt)
            .ToListAsync();
    }

    public async Task<Goal?> GetByIdAsync(string id)
    {
        if (!Guid.TryParse(id, out var guid)) return null;
        return await _context.Goals.FirstOrDefaultAsync(g => g.Id == guid);
    }

    public async Task AddAsync(Goal goal)
    {
        await _context.Goals.AddAsync(goal);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateAsync(Goal goal)
    {
        _context.Goals.Update(goal);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(string id)
    {
        if (!Guid.TryParse(id, out var guid)) return;
        var existing = await _context.Goals.FirstOrDefaultAsync(g => g.Id == guid);
        if (existing != null)
        {
            _context.Goals.Remove(existing);
            await _context.SaveChangesAsync();
        }
    }
}
