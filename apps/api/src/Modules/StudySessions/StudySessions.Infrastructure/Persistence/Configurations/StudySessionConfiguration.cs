using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Modules.StudySessions.Infrastructure.Persistence.Configurations;

internal sealed class StudySessionConfiguration : IEntityTypeConfiguration<StudySession>
{
    public void Configure(EntityTypeBuilder<StudySession> builder)
    {
        builder.ToTable("StudySessions", "study_sessions");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).ValueGeneratedNever();
        builder.Property(e => e.UserId).HasMaxLength(100).IsRequired();
        builder.Property(e => e.SubjectId).HasMaxLength(100);
        builder.Property(e => e.SubjectName).HasMaxLength(200);
        builder.Property(e => e.EmptyCount);
        builder.HasIndex(e => new { e.UserId, e.ModuleType });
        builder.HasIndex(e => new { e.UserId, e.ModuleType, e.CreatedAt });
        builder.HasIndex(e => new { e.UserId, e.CreatedAt });
        builder.HasIndex(e => new { e.UserId, e.SourceRecordId });
    }
}
