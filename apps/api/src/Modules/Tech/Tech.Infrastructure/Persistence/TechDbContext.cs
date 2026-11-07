using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence;

internal sealed class TechDbContext(DbContextOptions<TechDbContext> options) : DbContext(options)
{
    internal DbSet<TechPhase> TechPhases => Set<TechPhase>();
    internal DbSet<TechTopic> TechTopics => Set<TechTopic>();
    internal DbSet<TechResource> TechResources => Set<TechResource>();
    internal DbSet<TechTopicProgress> TechTopicProgress => Set<TechTopicProgress>();
    internal DbSet<TechResourceProgress> TechResourceProgress => Set<TechResourceProgress>();
    internal DbSet<TechPortfolioProject> TechPortfolioProjects => Set<TechPortfolioProject>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        configurationBuilder.Properties<TechPhaseId>().HaveConversion<TechPhaseIdConverter>();
        configurationBuilder.Properties<TechTopicId>().HaveConversion<TechTopicIdConverter>();
        configurationBuilder.Properties<TechPortfolioProjectId>().HaveConversion<TechPortfolioProjectIdConverter>();
        configurationBuilder.Properties<TechResourceProgressId>().HaveConversion<TechResourceProgressIdConverter>();
        configurationBuilder.Properties<TechTopicProgressId>().HaveConversion<TechTopicProgressIdConverter>();
        configurationBuilder.Properties<TechResourceId>().HaveConversion<TechResourceIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("tech");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(TechDbContext).Assembly);
    }
}
