using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Application.Abstractions;

/// <summary>Tekrarlayan plan kuralları. Yazımlar kaydedilmez; <c>IUnitOfWork</c> ile kaydedilir.</summary>
internal interface IRecurringPlanRepository
{
    Task<IReadOnlyList<RecurringPlan>> ListAsync(
        string userId,
        CancellationToken cancellationToken = default);

    /// <summary>Tarih aralığı <paramref name="date"/> gününü kapsayan kurallar (hafta günü süzmesi çağırana kalır).</summary>
    Task<IReadOnlyList<RecurringPlan>> ListActiveOnAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken = default);

    Task<RecurringPlan?> GetAsync(
        string userId,
        RecurringPlanId id,
        CancellationToken cancellationToken = default);

    /// <summary>Kimlik herhangi bir kullanıcıda kullanılıyor mu (istemci kimliği çakışması için).</summary>
    Task<bool> ExistsAsync(
        RecurringPlanId id,
        CancellationToken cancellationToken = default);

    void Add(RecurringPlan plan);

    void Remove(RecurringPlan plan);
}
