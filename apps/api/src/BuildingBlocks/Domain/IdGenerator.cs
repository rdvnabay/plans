namespace PersonalHub.BuildingBlocks.Domain;

public static class IdGenerator
{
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
}
