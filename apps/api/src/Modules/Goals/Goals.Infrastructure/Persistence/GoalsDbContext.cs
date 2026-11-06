using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Goals;

namespace PersonalHub.Modules.Goals.Infrastructure.Persistence;

internal sealed class GoalsDbContext(DbContextOptions<GoalsDbContext> options) : DbContext(options)
{
    internal DbSet<Goal> Goals => Set<Goal>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);

        configurationBuilder
            .Properties<GoalId>()
            .HaveConversion<GoalIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("goals");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(GoalsDbContext).Assembly);
    }
}
