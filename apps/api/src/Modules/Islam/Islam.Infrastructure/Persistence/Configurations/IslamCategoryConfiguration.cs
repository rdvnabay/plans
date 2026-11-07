using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence.Configurations;

internal sealed class IslamCategoryConfiguration : IEntityTypeConfiguration<IslamCategory>
{
    public void Configure(EntityTypeBuilder<IslamCategory> builder)
    {
        builder.ToTable("IslamCategories", "islam");
        builder.Ignore(category => category.DomainEvents);
        builder.HasKey(category => category.Id);
        builder.Property(category => category.Id).ValueGeneratedNever();
        builder.Property(category => category.Name).HasMaxLength(150).IsRequired();

        builder.HasMany(category => category.Topics)
            .WithOne()
            .HasForeignKey(topic => topic.CategoryId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Navigation(category => category.Topics)
            .UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
