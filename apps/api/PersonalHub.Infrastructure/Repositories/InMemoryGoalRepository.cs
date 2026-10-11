using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Infrastructure.Repositories;

public class InMemoryGoalRepository : IGoalRepository
{
    private readonly List<Goal> _goals = new();

    public Task<List<Goal>> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default) =>
        Task.FromResult(_goals.Where(g => g.UserId == userId).ToList());

    public Task<Goal?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default) =>
        Task.FromResult(_goals.FirstOrDefault(g => g.Id == id && g.UserId == userId));

    public Task AddAsync(Goal goal, CancellationToken cancellationToken = default)
    {
        _goals.Add(goal);
        return Task.CompletedTask;
    }

    public Task UpdateAsync(Goal goal, CancellationToken cancellationToken = default)
    {
        var i = _goals.FindIndex(g => g.Id == goal.Id);
        if (i >= 0) _goals[i] = goal;
        return Task.CompletedTask;
    }

    public Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        _goals.RemoveAll(g => g.Id == id && g.UserId == userId);
        return Task.CompletedTask;
    }
}
