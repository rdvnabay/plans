using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace PersonalHub.Tests.Auth;

/// <summary>
/// Makes the production (SQL Server) model usable on SQLite: drops nvarchar(max)-style column types and stores
/// DateTimeOffset as sortable binary so comparisons translate to SQL.
/// </summary>
public sealed class SqliteCompatibleModelCustomizer(ModelCustomizerDependencies dependencies) : ModelCustomizer(dependencies)
{
    public override void Customize(ModelBuilder modelBuilder, DbContext context)
    {
        base.Customize(modelBuilder, context);
        foreach (var property in modelBuilder.Model.GetEntityTypes().SelectMany(entity => entity.GetProperties()))
        {
            if (property.GetColumnType()?.Contains("max", StringComparison.OrdinalIgnoreCase) == true)
                property.SetColumnType(null);
            if (property.ClrType == typeof(DateTimeOffset) || property.ClrType == typeof(DateTimeOffset?))
                property.SetValueConverter(new DateTimeOffsetToBinaryConverter());
        }
    }
}
