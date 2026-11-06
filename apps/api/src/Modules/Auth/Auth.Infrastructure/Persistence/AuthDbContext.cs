using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace PersonalHub.Modules.Auth.Infrastructure.Persistence;

public class AuthDbContext(DbContextOptions<AuthDbContext> options)
    : IdentityDbContext<PersonalHubUser, IdentityRole<Guid>, Guid>(options)
{
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("auth");

        modelBuilder.Entity<PersonalHubUser>(entity =>
        {
            entity.ToTable("Users", "auth");
        });

        modelBuilder.Entity<IdentityRole<Guid>>(entity => entity.ToTable("AspNetRoles", "auth"));
        modelBuilder.Entity<IdentityUserRole<Guid>>(entity => entity.ToTable("AspNetUserRoles", "auth"));
        modelBuilder.Entity<IdentityUserClaim<Guid>>(entity => entity.ToTable("AspNetUserClaims", "auth"));
        modelBuilder.Entity<IdentityUserLogin<Guid>>(entity => entity.ToTable("AspNetUserLogins", "auth"));
        modelBuilder.Entity<IdentityRoleClaim<Guid>>(entity => entity.ToTable("AspNetRoleClaims", "auth"));
        modelBuilder.Entity<IdentityUserToken<Guid>>(entity => entity.ToTable("AspNetUserTokens", "auth"));

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.ToTable("RefreshTokens", "auth");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.TokenHash).HasMaxLength(32).IsFixedLength().IsRequired();
            entity.Property(x => x.RevokedReason).HasMaxLength(40);
            entity.HasIndex(x => x.TokenHash).IsUnique();
            entity.HasIndex(x => x.FamilyId);
            entity.HasIndex(x => new { x.UserId, x.ExpiresAt });
            entity.HasOne<PersonalHubUser>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });
    }
}
