using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence.Configurations;

internal sealed class QuranJuzCompletionConfiguration : IEntityTypeConfiguration<QuranJuzCompletion>
{
    public void Configure(EntityTypeBuilder<QuranJuzCompletion> builder)
    {
        builder.ToTable("QuranJuzCompletions", "islam");
        builder.HasKey(completion => completion.Id);
        builder.Property(completion => completion.UserId).HasMaxLength(100).IsRequired();
        builder.Property(completion => completion.CompletedOn).HasColumnType("date");
        builder.HasIndex(completion => new { completion.UserId, completion.KhatmNumber, completion.JuzNumber }).IsUnique();
    }
}
