using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Infrastructure.Persistence.Configurations;

internal sealed class BudgetEntryConfiguration : IEntityTypeConfiguration<BudgetEntry>
{
    private const int MaxUserIdLength = 100;
    private const int AmountPrecision = 12;
    private const int AmountScale = 2;
    private const int MaxCategoryLength = 80;
    private const int MaxDescriptionLength = 240;
    private const int MaxMemberNameLength = 100;

    public void Configure(EntityTypeBuilder<BudgetEntry> builder)
    {
        builder.ToTable("BudgetEntries", "budget");
        builder.HasKey(entry => entry.Id);
        builder.Property(entry => entry.UserId).HasMaxLength(MaxUserIdLength).IsRequired();
        builder.Property(entry => entry.Amount).HasPrecision(AmountPrecision, AmountScale);
        builder.Property(entry => entry.Category).HasMaxLength(MaxCategoryLength).IsRequired();
        builder.Property(entry => entry.Description).HasMaxLength(MaxDescriptionLength);
        builder.Property(entry => entry.MemberName).HasMaxLength(MaxMemberNameLength);
        builder.Property(entry => entry.EntryDate).HasColumnType("date");
        builder.HasIndex(entry => new
        {
            entry.UserId,
            entry.Scope,
            entry.EntryDate,
        });
    }
}
