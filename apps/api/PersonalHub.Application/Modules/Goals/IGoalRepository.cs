using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Goals;

public interface IGoalRepository
{
    Task<List<Goal>> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default);
    Task<Goal?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    Task AddAsync(Goal goal, CancellationToken cancellationToken = default);
    Task UpdateAsync(Goal goal, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default);
}
