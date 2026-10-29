using PersonalHub.Domain.Goals;

namespace PersonalHub.Modules.Goals.Application.Abstractions;

/// <summary>Hedef yazımları kaydedilmez; <c>IUnitOfWork</c> ile yazılır.</summary>
public interface IGoalRepository
{
    /// <summary>Kullanıcının tüm hedefleri (salt okunur).</summary>
    Task<List<Goal>> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default);

    /// <summary>Kullanıcının tek bir hedefi (izlenen; değişiklik <c>IUnitOfWork</c> ile yazılır).</summary>
    Task<Goal?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default);

    void Add(Goal goal);
    void Remove(Goal goal);
}
