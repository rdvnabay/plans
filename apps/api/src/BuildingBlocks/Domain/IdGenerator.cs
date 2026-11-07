using System.Security.Cryptography;
using System.Text;

namespace PersonalHub.BuildingBlocks.Domain;

public static class IdGenerator
{
    private static readonly Guid PersonalHubNamespace = new("9b5e527b-5867-4632-a567-27b2fa955f30");

    public static Guid New()
    {
        Span<byte> rfc = stackalloc byte[16];
        Guid.CreateVersion7().TryWriteBytes(
            rfc,
            bigEndian: true,
            out _);

        // SQL Server karsilastirma sirasi: bayt 10-15, 8-9, 6-7, 4-5, 0-3
        Span<byte> sql = stackalloc byte[16];
        rfc[0..6].CopyTo(sql[10..]);
        rfc[6..8].CopyTo(sql[8..]);
        rfc[8..10].CopyTo(sql[6..]);
        rfc[10..12].CopyTo(sql[4..]);
        rfc[12..16].CopyTo(sql[0..]);

        return new Guid(sql);
    }

    /// <summary>
    /// Generates a deterministic UUID (RFC 4122 Version 5, SHA-1 based) from a given namespace and text key.
    /// Used for reproducible seed catalog identities (e.g. subjects, topics, categories).
    /// </summary>
    public static Guid FromName(string name, Guid? namespaceId = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        var ns = namespaceId ?? PersonalHubNamespace;
        Span<byte> nsBytes = stackalloc byte[16];
        ns.TryWriteBytes(nsBytes, bigEndian: true, out _);

        var nameBytes = Encoding.UTF8.GetBytes(name.Trim());
        Span<byte> hash = stackalloc byte[20];

        using (var sha1 = IncrementalHash.CreateHash(HashAlgorithmName.SHA1))
        {
            sha1.AppendData(nsBytes);
            sha1.AppendData(nameBytes);
            sha1.GetHashAndReset(hash);
        }

        // RFC 4122 Version 5:
        // Set version to 5 (bits 4-7 of octet 6 to 0101)
        hash[6] = (byte)((hash[6] & 0x0F) | 0x50);
        // Set variant to RFC 4122 (bits 6-7 of octet 8 to 10)
        hash[8] = (byte)((hash[8] & 0x3F) | 0x80);

        return new Guid(hash[..16], bigEndian: true);
    }
}
