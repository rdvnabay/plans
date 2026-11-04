using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application;

/// <summary>
/// Alan hatalarını tek kanala çevirir: aynı alanın metinleri tekilleştirilir ve alan adı istek gövdesindeki adla
/// kalır, böylece istemci hatayı doğru alana bağlayabilir.
/// </summary>
internal static class AuthFieldErrors
{
    public static UseCaseValidationException From(IReadOnlyList<AuthFieldError>? errors) => new(Group(errors));

    public static UseCaseValidationException Single(string field, string message) =>
        new(new Dictionary<string, string[]>(StringComparer.Ordinal) { [field] = [message] });

    private static Dictionary<string, string[]> Group(IReadOnlyList<AuthFieldError>? errors) =>
        (errors ?? [])
            .GroupBy(error => error.Field, StringComparer.Ordinal)
            .ToDictionary(
                group => group.Key,
                group => group.Select(error => error.Message).Distinct(StringComparer.Ordinal).ToArray(),
                StringComparer.Ordinal);
}
