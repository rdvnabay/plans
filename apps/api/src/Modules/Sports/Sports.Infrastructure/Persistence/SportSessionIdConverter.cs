using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Sports;

namespace PersonalHub.Modules.Sports.Infrastructure.Persistence;

internal sealed class SportSessionIdConverter() : ValueConverter<SportSessionId, Guid>(
    id => id.Value,
    value => new SportSessionId(value));
