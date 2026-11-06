using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence;

internal sealed class TechPortfolioProjectIdConverter() : ValueConverter<TechPortfolioProjectId, Guid>(
    id => id.Value,
    value => new TechPortfolioProjectId(value));
