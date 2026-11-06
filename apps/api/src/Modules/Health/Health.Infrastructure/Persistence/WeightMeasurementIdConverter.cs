using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Health;

namespace PersonalHub.Modules.Health.Infrastructure.Persistence;

internal sealed class WeightMeasurementIdConverter() : ValueConverter<WeightMeasurementId, Guid>(
    id => id.Value,
    value => new WeightMeasurementId(value));
