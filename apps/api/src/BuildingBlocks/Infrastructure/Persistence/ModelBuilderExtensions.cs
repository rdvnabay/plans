using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.BuildingBlocks.Infrastructure.Persistence.Converters;

namespace PersonalHub.BuildingBlocks.Infrastructure.Persistence;

public static class ModelBuilderExtensions
{
    private static readonly UtcDateTimeConverter UtcConverter = new();
    private static readonly ValueConverter<DateTime?, DateTime?> NullableUtcConverter = new(
        v => v.HasValue ? (v.Value.Kind == DateTimeKind.Utc ? v.Value : DateTime.SpecifyKind(v.Value, DateTimeKind.Utc)) : v,
        v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v);

    /// <summary>
    /// Applies UTC normalization to all DateTime and nullable DateTime properties in the model.
    /// Essential for PostgreSQL (Npgsql) compliance while fully safe on SQL Server.
    /// </summary>
    public static ModelBuilder ApplyUtcDateTimeConventions(this ModelBuilder modelBuilder)
    {
        ArgumentNullException.ThrowIfNull(modelBuilder);

        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            foreach (var property in entityType.GetProperties())
            {
                if (property.ClrType == typeof(DateTime))
                {
                    property.SetValueConverter(UtcConverter);
                }
                else if (property.ClrType == typeof(DateTime?))
                {
                    property.SetValueConverter(NullableUtcConverter);
                }
            }
        }

        return modelBuilder;
    }
}
