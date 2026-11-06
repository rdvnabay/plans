namespace PersonalHub.Modules.Auth.Infrastructure.Persistence;

/// <summary>
/// Opaque refresh token record. Only the SHA-256 hash of the token is stored, so a database leak does not
/// yield usable tokens. Tokens rotate on every use; all tokens issued from one sign-in share a
/// <see cref="FamilyId"/> so presenting an already-used token (replay) revokes the whole family.
/// </summary>
public sealed class RefreshToken
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid FamilyId { get; set; }
    public byte[] TokenHash { get; set; } = [];
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset ExpiresAt { get; set; }
    /// <summary>Hard limit for the family: rotation never extends a session beyond this instant.</summary>
    public DateTimeOffset FamilyExpiresAt { get; set; }
    public DateTimeOffset? ConsumedAt { get; set; }
    public DateTimeOffset? RevokedAt { get; set; }
    public string? RevokedReason { get; set; }
}
