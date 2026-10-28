using System.Buffers.Text;
using System.Diagnostics.CodeAnalysis;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Infrastructure.Data.Identity;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Infrastructure;

public sealed record IssuedRefreshToken(string Value, DateTimeOffset ExpiresAt);

public enum RefreshRotationStatus
{
    Rotated,
    Invalid,
    /// <summary>An already-used token was presented: likely theft. The whole family has been revoked.</summary>
    ReuseDetected,
}

public sealed record RefreshRotationResult(RefreshRotationStatus Status, Guid UserId = default, IssuedRefreshToken? Token = null);

/// <summary>
/// Rotating refresh tokens with reuse detection (OAuth 2.0 Security BCP). Raw tokens are 256-bit random
/// values returned to the client once; the database stores only their SHA-256 hash.
/// </summary>
public sealed class RefreshTokenService(
    PersonalHubDbContext db,
    ITransactionRunner transactionRunner,
    IOptions<AuthOptions> options,
    TimeProvider timeProvider)
{
    private readonly RefreshTokenOptions _lifetimes = options.Value.RefreshTokens;

    public async Task<IssuedRefreshToken> IssueAsync(Guid userId, CancellationToken cancellationToken)
    {
        var now = timeProvider.GetUtcNow();
        // Opportunistic cleanup keeps the table bounded without a background job.
        await db.RefreshTokens
            .Where(token => token.UserId == userId && token.FamilyExpiresAt < now)
            .ExecuteDeleteAsync(cancellationToken);

        return await AddAsync(userId, Guid.NewGuid(), now.AddDays(_lifetimes.AbsoluteDays), now, cancellationToken);
    }

    public async Task<RefreshRotationResult> RotateAsync(string? rawToken, CancellationToken cancellationToken)
    {
        if (!LooksLikeToken(rawToken)) return new(RefreshRotationStatus.Invalid);

        var hash = Hash(rawToken);
        var current = await db.RefreshTokens.AsNoTracking()
            .SingleOrDefaultAsync(token => token.TokenHash == hash, cancellationToken);
        if (current is null || current.RevokedAt is not null) return new(RefreshRotationStatus.Invalid);

        var now = timeProvider.GetUtcNow();
        if (current.ConsumedAt is not null)
        {
            await RevokeFamilyAsync(current.FamilyId, "reuse-detected", cancellationToken);
            return new(RefreshRotationStatus.ReuseDetected, current.UserId);
        }
        if (current.ExpiresAt <= now || current.FamilyExpiresAt <= now) return new(RefreshRotationStatus.Invalid);

        // Claim and successor commit together: if the insert fails the token stays unconsumed, so the client's
        // retry is not mistaken for reuse and the family is not revoked.
        IssuedRefreshToken? next = null;
        await transactionRunner.ExecuteAsync(async cancellation =>
        {
            // Atomic claim: two concurrent requests with the same token cannot both rotate it.
            var claimed = await db.RefreshTokens
                .Where(token => token.Id == current.Id && token.ConsumedAt == null && token.RevokedAt == null)
                .ExecuteUpdateAsync(setters => setters.SetProperty(token => token.ConsumedAt, now), cancellation);
            if (claimed > 0) next = await AddAsync(current.UserId, current.FamilyId, current.FamilyExpiresAt, now, cancellation);
        }, cancellationToken);
        if (next is null)
        {
            await RevokeFamilyAsync(current.FamilyId, "reuse-detected", cancellationToken);
            return new(RefreshRotationStatus.ReuseDetected, current.UserId);
        }

        return new(RefreshRotationStatus.Rotated, current.UserId, next);
    }

    /// <summary>Signs out the session the token belongs to. Unknown tokens are ignored (no oracle).</summary>
    public async Task RevokeAsync(string? rawToken, CancellationToken cancellationToken)
    {
        if (!LooksLikeToken(rawToken)) return;
        var hash = Hash(rawToken);
        var familyId = await db.RefreshTokens.Where(token => token.TokenHash == hash)
            .Select(token => (Guid?)token.FamilyId)
            .SingleOrDefaultAsync(cancellationToken);
        if (familyId is { } id) await RevokeFamilyAsync(id, "logout", cancellationToken);
    }

    public Task<int> RevokeAllAsync(Guid userId, string reason, CancellationToken cancellationToken)
    {
        var now = timeProvider.GetUtcNow();
        return db.RefreshTokens
            .Where(token => token.UserId == userId && token.RevokedAt == null)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(token => token.RevokedAt, now)
                .SetProperty(token => token.RevokedReason, reason), cancellationToken);
    }

    private Task<int> RevokeFamilyAsync(Guid familyId, string reason, CancellationToken cancellationToken)
    {
        var now = timeProvider.GetUtcNow();
        return db.RefreshTokens
            .Where(token => token.FamilyId == familyId && token.RevokedAt == null)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(token => token.RevokedAt, now)
                .SetProperty(token => token.RevokedReason, reason), cancellationToken);
    }

    private async Task<IssuedRefreshToken> AddAsync(Guid userId, Guid familyId, DateTimeOffset familyExpiresAt, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var raw = Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(32));
        var expiresAt = now.AddDays(_lifetimes.SlidingDays);
        if (expiresAt > familyExpiresAt) expiresAt = familyExpiresAt;

        db.RefreshTokens.Add(new RefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            FamilyId = familyId,
            TokenHash = Hash(raw),
            CreatedAt = now,
            ExpiresAt = expiresAt,
            FamilyExpiresAt = familyExpiresAt,
        });
        await db.SaveChangesAsync(cancellationToken);
        return new(raw, expiresAt);
    }

    // 32 random bytes encode to 43 base64url characters; reject anything else before touching the database.
    private static bool LooksLikeToken([NotNullWhen(true)] string? value) => value is { Length: 43 };

    private static byte[] Hash(string raw) => SHA256.HashData(Encoding.ASCII.GetBytes(raw));
}
