using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Infrastructure.Persistence.Configurations;

internal sealed class LanguageProfileConfiguration : IEntityTypeConfiguration<LanguageProfile>
{
    public void Configure(EntityTypeBuilder<LanguageProfile> builder)
    {
        builder.ToTable("LanguageProfiles", "languages");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id)
            .ValueGeneratedNever();
        builder.Property(e => e.UserId).HasMaxLength(100).IsRequired();
        builder.Property(e => e.LanguageCode).HasMaxLength(10).IsRequired();
    }
}
