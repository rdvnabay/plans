using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Infrastructure.Repositories;

public interface IGoalRepository
{
    Task<List<Goal>> GetByUserIdAsync(string userId);
    Task<Goal?> GetByIdAsync(string id);
    Task AddAsync(Goal goal);
    Task UpdateAsync(Goal goal);
    Task DeleteAsync(string id);
}

public class InMemoryGoalRepository : IGoalRepository
{
    private readonly List<Goal> _goals = new();

    public Task<List<Goal>> GetByUserIdAsync(string userId) =>
        Task.FromResult(_goals.Where(g => g.UserId == userId).ToList());

    public Task<Goal?> GetByIdAsync(string id) =>
        Task.FromResult(_goals.FirstOrDefault(g => g.Id.ToString() == id));

    public Task AddAsync(Goal goal)
    {
        _goals.Add(goal);
        return Task.CompletedTask;
    }

    public Task UpdateAsync(Goal goal)
    {
        var i = _goals.FindIndex(g => g.Id == goal.Id);
        if (i >= 0) _goals[i] = goal;
        return Task.CompletedTask;
    }

    public Task DeleteAsync(string id)
    {
        _goals.RemoveAll(g => g.Id.ToString() == id);
        return Task.CompletedTask;
    }
}
