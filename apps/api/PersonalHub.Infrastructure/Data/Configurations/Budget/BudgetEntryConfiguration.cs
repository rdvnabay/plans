using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Budget;

namespace PersonalHub.Infrastructure.Data.Configurations.Budget;

internal sealed class BudgetEntryConfiguration : IEntityTypeConfiguration<BudgetEntry>
{
    public void Configure(EntityTypeBuilder<BudgetEntry> builder)
    {
        builder.ToTable("BudgetEntries");
        builder.HasKey(entry => entry.Id);
        builder.Property(entry => entry.UserId).HasMaxLength(100).IsRequired();
        builder.Property(entry => entry.Amount).HasPrecision(12, 2);
        builder.Property(entry => entry.Category).HasMaxLength(80).IsRequired();
        builder.Property(entry => entry.Description).HasMaxLength(240);
        builder.Property(entry => entry.MemberName).HasMaxLength(100);
        builder.Property(entry => entry.EntryDate).HasColumnType("date");
        builder.HasIndex(entry => new { entry.UserId, entry.Scope, entry.EntryDate });
    }
}
