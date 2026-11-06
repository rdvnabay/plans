using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence.Configurations;

internal sealed class IslamStudyNoteConfiguration : IEntityTypeConfiguration<IslamStudyNote>
{
    public void Configure(EntityTypeBuilder<IslamStudyNote> builder)
    {
        builder.ToTable("IslamStudyNotes", "islam");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.UserId).HasMaxLength(100).IsRequired();
        builder.Property(e => e.Title).HasMaxLength(200);
    }
}
