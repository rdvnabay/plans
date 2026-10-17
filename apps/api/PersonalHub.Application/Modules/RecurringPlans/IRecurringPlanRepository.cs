using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.RecurringPlans;

public interface IRecurringPlanRepository
{
    Task<IReadOnlyList<RecurringPlan>> ListAsync(string userId, CancellationToken cancellationToken = default);
    /// <summary>Tarih aralığı <paramref name="date"/> gününü kapsayan kurallar (hafta günü süzmesi çağırana kalır).</summary>
    Task<IReadOnlyList<RecurringPlan>> ListActiveOnAsync(string userId, DateOnly date, CancellationToken cancellationToken = default);
    Task<RecurringPlan?> GetAsync(string userId, Guid id, CancellationToken cancellationToken = default);
    /// <summary>Kimlik herhangi bir kullanıcıda kullanılıyor mu (istemci kimliği çakışması için).</summary>
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    /// <summary>Kaydı ekler; değişiklikler <see cref="SaveChangesAsync"/> ile yazılır.</summary>
    Task AddAsync(RecurringPlan plan, CancellationToken cancellationToken = default);
    void Remove(RecurringPlan plan);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
