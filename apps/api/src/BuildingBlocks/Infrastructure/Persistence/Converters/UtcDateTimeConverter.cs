using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace PersonalHub.BuildingBlocks.Infrastructure.Persistence.Converters;

/// <summary>
/// Ensures all DateTime values are stored and retrieved as UTC, meeting PostgreSQL requirements
/// while maintaining compatibility with SQL Server.
/// </summary>
public sealed class UtcDateTimeConverter : ValueConverter<DateTime, DateTime>
{
    public UtcDateTimeConverter()
        : base(
            v => v.Kind == DateTimeKind.Utc ? v : DateTime.SpecifyKind(v, DateTimeKind.Utc),
            v => DateTime.SpecifyKind(v, DateTimeKind.Utc))
    {
    }
}
