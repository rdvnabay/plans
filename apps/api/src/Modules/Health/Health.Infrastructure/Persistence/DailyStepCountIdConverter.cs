using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Health;

namespace PersonalHub.Modules.Health.Infrastructure.Persistence;

internal sealed class DailyStepCountIdConverter() : ValueConverter<DailyStepCountId, Guid>(
    id => id.Value,
    value => new DailyStepCountId(value));
