using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence;

internal sealed class TechTopicProgressIdConverter() : ValueConverter<TechTopicProgressId, Guid>(
    id => id.Value,
    value => new TechTopicProgressId(value));
