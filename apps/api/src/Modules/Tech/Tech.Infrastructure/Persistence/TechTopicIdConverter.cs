using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence;

internal sealed class TechTopicIdConverter() : ValueConverter<TechTopicId, Guid>(
    id => id.Value,
    value => new TechTopicId(value));
