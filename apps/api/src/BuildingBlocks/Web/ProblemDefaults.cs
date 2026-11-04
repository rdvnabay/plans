using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.BuildingBlocks.Web;

/// <summary>
/// ProblemDetails yanıtlarının ortak alanları. `type` ve hata türü→durum kodu eşlemesi burada tek kez yazılır; host ve
/// modüller aynı değerleri kullanır (API-02).
/// </summary>
/// <remarks>
/// Durum koduna göre genel bir `code` atanmaz: bazı uçlar 401/404 gibi kodları kullanıcıya özel metinle döndürür
/// (ör. giriş hatası). `code` yalnız hatayı üreten use case veya exception eşlemesi tarafından eklenir.
/// </remarks>
public static class ProblemDefaults
{
    /// <summary><see cref="ErrorType"/> değerinin HTTP durum kodu.</summary>
    public static int StatusFor(ErrorType type) => type switch
    {
        ErrorType.Validation or ErrorType.Rule => StatusCodes.Status400BadRequest,
        ErrorType.Unauthorized => StatusCodes.Status401Unauthorized,
        ErrorType.Forbidden => StatusCodes.Status403Forbidden,
        ErrorType.NotFound => StatusCodes.Status404NotFound,
        ErrorType.Conflict => StatusCodes.Status409Conflict,
        ErrorType.TooManyRequests => StatusCodes.Status429TooManyRequests,
        _ => StatusCodes.Status500InternalServerError
    };

    /// <summary>Durum kodunun RFC bölüm bağlantısı.</summary>
    public static string TypeFor(int status) => status switch
    {
        StatusCodes.Status400BadRequest => "https://tools.ietf.org/html/rfc9110#section-15.5.1",
        StatusCodes.Status401Unauthorized => "https://tools.ietf.org/html/rfc9110#section-15.5.2",
        StatusCodes.Status403Forbidden => "https://tools.ietf.org/html/rfc9110#section-15.5.4",
        StatusCodes.Status404NotFound => "https://tools.ietf.org/html/rfc9110#section-15.5.5",
        StatusCodes.Status409Conflict => "https://tools.ietf.org/html/rfc9110#section-15.5.10",
        StatusCodes.Status413PayloadTooLarge => "https://tools.ietf.org/html/rfc9110#section-15.5.14",
        StatusCodes.Status415UnsupportedMediaType => "https://tools.ietf.org/html/rfc9110#section-15.5.16",
        StatusCodes.Status429TooManyRequests => "https://tools.ietf.org/html/rfc6585#section-4",
        _ => "https://tools.ietf.org/html/rfc9110#section-15.6.1"
    };
}
