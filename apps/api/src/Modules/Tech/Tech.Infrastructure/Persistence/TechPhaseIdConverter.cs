using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence;

internal sealed class TechPhaseIdConverter() : ValueConverter<TechPhaseId, Guid>(
    id => id.Value,
    value => new TechPhaseId(value));
