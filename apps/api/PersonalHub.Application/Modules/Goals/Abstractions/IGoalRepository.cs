using PersonalHub.Domain.Goals;

namespace PersonalHub.Application.Modules.Goals.Abstractions;

public interface IGoalRepository
{
    Task<List<Goal>> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default);
    Task<Goal?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    Task AddAsync(Goal goal, CancellationToken cancellationToken = default);
    Task UpdateAsync(Goal goal, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default);
}
