using PersonalHub.Domain.Goals;

namespace PersonalHub.Modules.Goals.Application.Abstractions;

/// <summary>Goal query operations for application read use cases.</summary>
internal interface IGoalRepository
{
    /// <summary>Kullanıcının tüm hedefleri (salt okunur).</summary>
    Task<List<Goal>> GetByUserIdAsync(
        string userId,
        CancellationToken cancellationToken = default);

    /// <summary>Kullanıcının tek bir hedefi (salt okunur).</summary>
    Task<Goal?> GetByIdAsync(
        GoalId id,
        string userId,
        CancellationToken cancellationToken = default);
}
