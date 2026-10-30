using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence.Configurations;

internal sealed class IslamCategoryConfiguration : IEntityTypeConfiguration<IslamCategory>
{
    public void Configure(EntityTypeBuilder<IslamCategory> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).HasMaxLength(100);
        builder.Property(e => e.Name).HasMaxLength(150).IsRequired();
        builder.HasMany(e => e.Topics)
              .WithOne()
              .HasForeignKey(t => t.CategoryId)
              .OnDelete(DeleteBehavior.Cascade);
    }
}
