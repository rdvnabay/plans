using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence;

internal sealed class IslamTopicIdConverter() : ValueConverter<IslamTopicId, Guid>(
    id => id.Value,
    value => new IslamTopicId(value));
