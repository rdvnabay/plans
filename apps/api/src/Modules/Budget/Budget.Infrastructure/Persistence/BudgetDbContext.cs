using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Budget.Domain.Budget;
using PersonalHub.Modules.Budget.Infrastructure.Persistence.Configurations;

namespace PersonalHub.Modules.Budget.Infrastructure.Persistence;

internal sealed class BudgetDbContext(DbContextOptions<BudgetDbContext> options)
    : DbContext(options)
{
    internal DbSet<BudgetEntry> BudgetEntries => Set<BudgetEntry>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        configurationBuilder.Properties<BudgetEntryId>().HaveConversion<BudgetEntryIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("budget");
        modelBuilder.ApplyConfiguration(new BudgetEntryConfiguration());
    }
}
