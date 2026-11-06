using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence;

internal sealed class RecurringPlansDbContext(DbContextOptions<RecurringPlansDbContext> options) : DbContext(options)
{
    internal DbSet<RecurringPlan> RecurringPlans => Set<RecurringPlan>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        configurationBuilder.Properties<RecurringPlanId>().HaveConversion<RecurringPlanIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("recurring_plans");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(RecurringPlansDbContext).Assembly);
    }
}
