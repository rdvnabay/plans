using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Health;

namespace PersonalHub.Modules.Health.Infrastructure.Persistence;

internal sealed class HealthSettingsIdConverter() : ValueConverter<HealthSettingsId, Guid>(
    id => id.Value,
    value => new HealthSettingsId(value));
