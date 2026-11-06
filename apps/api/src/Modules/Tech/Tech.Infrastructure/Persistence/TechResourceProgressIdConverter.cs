using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence;

internal sealed class TechResourceProgressIdConverter() : ValueConverter<TechResourceProgressId, Guid>(
    id => id.Value,
    value => new TechResourceProgressId(value));
