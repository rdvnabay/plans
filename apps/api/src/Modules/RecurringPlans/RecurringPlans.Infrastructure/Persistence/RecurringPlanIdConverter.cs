using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence;

internal sealed class RecurringPlanIdConverter() : ValueConverter<RecurringPlanId, Guid>(
    id => id.Value,
    value => new RecurringPlanId(value));
