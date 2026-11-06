using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Sports;

namespace PersonalHub.Modules.Sports.Infrastructure.Persistence.Configurations;

internal sealed class SportSessionConfiguration : IEntityTypeConfiguration<SportSession>
{
    public void Configure(EntityTypeBuilder<SportSession> builder)
    {
        builder.ToTable("SportSessions", "sports");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).ValueGeneratedNever();
        builder.Property(e => e.UserId).HasMaxLength(100).IsRequired();
        builder.Property(e => e.Branch).HasMaxLength(100).IsRequired();
    }
}
