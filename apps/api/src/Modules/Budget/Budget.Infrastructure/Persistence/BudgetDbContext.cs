using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Budget.Domain.Budget;
using PersonalHub.Modules.Budget.Infrastructure.Persistence.Configurations;

namespace PersonalHub.Modules.Budget.Infrastructure.Persistence;

internal sealed class BudgetDbContext(DbContextOptions<BudgetDbContext> options) : DbContext(options)
{
    internal DbSet<BudgetEntry> BudgetEntries => Set<BudgetEntry>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("budget");
        modelBuilder.ApplyConfiguration(new BudgetEntryConfiguration());
    }
}
