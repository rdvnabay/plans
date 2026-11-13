using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using PersonalHub.BuildingBlocks.Application.Exceptions;

namespace PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;

// Turns a SQL Server or PostgreSQL unique index/key violation, e.g. two first saves of the same day racing,
// into a ConflictException that the API maps to 409 (DATA-12).
public sealed class UniqueConstraintViolationInterceptor : SaveChangesInterceptor
{
    private const int SqlServerDuplicateKeyInUniqueIndex = 2601;
    private const int SqlServerUniqueConstraintViolation = 2627;
    private const string PostgreSqlUniqueViolationSqlState = "23505";

    public override void SaveChangesFailed(DbContextErrorEventData eventData) =>
        ThrowIfUniqueViolation(eventData.Exception);

    public override Task SaveChangesFailedAsync(DbContextErrorEventData eventData, CancellationToken cancellationToken = default)
    {
        ThrowIfUniqueViolation(eventData.Exception);
        return Task.CompletedTask;
    }

    public static bool IsUniqueViolation(Exception? exception)
    {
        if (exception is not DbUpdateException { InnerException: { } innerException })
        {
            return false;
        }

        if (innerException is SqlException { Number: SqlServerDuplicateKeyInUniqueIndex or SqlServerUniqueConstraintViolation }
            || IsPostgreSqlUniqueViolation(innerException))
        {
            return true;
        }

        return false;
    }

    private static void ThrowIfUniqueViolation(Exception? exception)
    {
        if (IsUniqueViolation(exception))
        {
            throw new ConflictException("Aynı kayıt eşzamanlı oluşturuldu.", exception!);
        }
    }

    private static bool IsPostgreSqlUniqueViolation(Exception innerException)
    {
        var type = innerException.GetType();
        if (!string.Equals(type.Name, "NpgsqlException", StringComparison.Ordinal)
            && !string.Equals(type.BaseType?.Name, "NpgsqlException", StringComparison.Ordinal)
            && !string.Equals(type.Name, "PostgresException", StringComparison.Ordinal))
        {
            return false;
        }

        var sqlStateProperty = type.GetProperty("SqlState");
        var sqlState = sqlStateProperty?.GetValue(innerException) as string;
        return string.Equals(sqlState, PostgreSqlUniqueViolationSqlState, StringComparison.Ordinal);
    }
}
