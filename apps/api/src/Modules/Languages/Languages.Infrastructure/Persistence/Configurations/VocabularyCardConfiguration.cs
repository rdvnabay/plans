using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Infrastructure.Persistence.Configurations;

internal sealed class VocabularyCardConfiguration : IEntityTypeConfiguration<VocabularyCard>
{
    public void Configure(EntityTypeBuilder<VocabularyCard> builder)
    {
        builder.ToTable("VocabularyCards", "languages");
        builder.Ignore(card => card.DomainEvents);
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id)
            .ValueGeneratedNever();
        builder.Property(e => e.UserId).HasMaxLength(100).IsRequired();
        builder.Property(e => e.LanguageCode).HasMaxLength(10).IsRequired();
        builder.Property(e => e.Word).HasMaxLength(150).IsRequired();
        builder.Property(e => e.Meaning).HasMaxLength(300).IsRequired();
    }
}
