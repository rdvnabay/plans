using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence;

public sealed class RecurringPlansDbContext(DbContextOptions<RecurringPlansDbContext> options) : DbContext(options)
{
    public DbSet<RecurringPlan> RecurringPlans => Set<RecurringPlan>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("recurringplans");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(RecurringPlansDbContext).Assembly);
    }
}
