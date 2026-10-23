using PersonalHub.Application.Modules.RecurringPlans.Abstractions;
using PersonalHub.Domain.RecurringPlans;

namespace PersonalHub.Application.Modules.RecurringPlans.Internal;

/// <summary>
/// Client-generated plan ids make retries safe: a repeated request finds the plan it already created.
/// </summary>
internal sealed class RecurringPlanClientIds(IRecurringPlanRepository recurringPlans)
{
    /// <summary>
    /// The caller's plan with <paramref name="clientId"/> if the request was already applied; null when the id is
    /// unused or not supplied. An id already used by another user is rejected.
    /// </summary>
    public async Task<RecurringPlan?> FindAppliedAsync(string userId, Guid? clientId, CancellationToken cancellationToken)
    {
        if (clientId is not { } id || id == Guid.Empty)
            return null;
        if (await recurringPlans.GetAsync(userId, id, cancellationToken) is { } applied)
            return applied;
        if (await recurringPlans.ExistsAsync(id, cancellationToken))
            throw new ArgumentException("Bu plan kimliği kullanılamaz.", nameof(clientId));
        return null;
    }
}
