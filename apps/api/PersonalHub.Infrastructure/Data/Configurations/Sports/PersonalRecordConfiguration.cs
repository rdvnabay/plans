using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Sports;

namespace PersonalHub.Infrastructure.Data.Configurations.Sports;

internal sealed class PersonalRecordConfiguration : IEntityTypeConfiguration<PersonalRecord>
{
    public void Configure(EntityTypeBuilder<PersonalRecord> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.UserId).HasMaxLength(100).IsRequired();
        builder.Property(e => e.Branch).HasMaxLength(100);
        builder.Property(e => e.Title).HasMaxLength(150);
    }
}
