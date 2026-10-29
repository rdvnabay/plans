using System.Diagnostics.CodeAnalysis;

namespace PersonalHub.BuildingBlocks.Application;

/// <summary>
/// Kullanıcıya gösterilecek bir hatanın makine tarafından okunur tanımı.
/// <para>
/// <see cref="Code"/> API sözleşmesinin parçasıdır: yayınlandıktan sonra değiştirilmez, yeniden kullanılmaz.
/// Format: modül hatalarında <c>{Modül}.{Varlık}.{Sebep}</c> (ör. <c>Books.Book.NotFound</c>), modül dışı ortak
/// kodlarda <c>{Alan}.{Sebep}</c> (ör. <c>Common.NotFound</c>) (API-20).
/// </para>
/// <para>
/// <see cref="Description"/> geliştirici/log içindir (İngilizce), son kullanıcıya gösterilmez.
/// Kullanıcı metnini istemci, <see cref="Code"/> ve <see cref="Params"/> üzerinden üretir.
/// </para>
/// <para>
/// Kural: her hata, bir sınıfta <c>public static readonly Error</c> alanı olarak TEK kez tanımlanır.
/// Parametreli hatalar <see cref="WithParams"/> ile kullanılır.
/// </para>
/// </summary>
[SuppressMessage("Naming", "CA1716:Identifiers should not match keywords", Justification = "Result companion type; the name is the shared vocabulary for expected failures in the error contract.")]
public record Error(string Code, string Description, ErrorType Type)
{
    /// <summary>İstemci çevirisinde <c>{{anahtar}}</c> olarak kullanılır. Anahtarlar camelCase olmalıdır.</summary>
    public IReadOnlyDictionary<string, object?>? Params { get; init; }

    public Error WithParams(params (string Key, object? Value)[] parameters)
    {
        ArgumentNullException.ThrowIfNull(parameters);

        return this with { Params = parameters.ToDictionary(parameter => parameter.Key, parameter => parameter.Value, StringComparer.Ordinal) };
    }
}
