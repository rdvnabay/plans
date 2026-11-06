using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence;

public sealed class TechModelConfiguration : IModuleModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(TechModelConfiguration).Assembly);
    }

    public void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<TechPortfolioProjectId>().HaveConversion<TechPortfolioProjectIdConverter>();
        configurationBuilder.Properties<TechResourceProgressId>().HaveConversion<TechResourceProgressIdConverter>();
        configurationBuilder.Properties<TechTopicProgressId>().HaveConversion<TechTopicProgressIdConverter>();
        configurationBuilder.Properties<TechResourceId>().HaveConversion<TechResourceIdConverter>();
    }
}
