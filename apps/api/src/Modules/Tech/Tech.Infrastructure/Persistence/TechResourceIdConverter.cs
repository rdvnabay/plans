using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence;

internal sealed class TechResourceIdConverter() : ValueConverter<TechResourceId, Guid>(
    id => id.Value,
    value => new TechResourceId(value));
