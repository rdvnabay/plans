using Microsoft.AspNetCore.Http;

namespace PersonalHub.BuildingBlocks.Web;

/// <summary>
/// ProblemDetails yanıtlarının ortak alanları. `type` eşlemesi burada tek kez yazılır; host ve modüller aynı
/// değerleri kullanır (API-02).
/// </summary>
/// <remarks>
/// Durum koduna göre genel bir `code` atanmaz: bazı uçlar 401/404 gibi kodları kullanıcıya özel Türkçe metinle
/// döndürür (ör. giriş hatası). `code` yalnız hatayı üreten use case veya exception eşlemesi tarafından eklenir.
/// </remarks>
public static class ProblemDefaults
{
    /// <summary>Durum kodunun RFC 9110 bölüm bağlantısı.</summary>
    public static string TypeFor(int status) => $"https://tools.ietf.org/html/rfc9110#section-{status switch
    {
        StatusCodes.Status400BadRequest => "15.5.1",
        StatusCodes.Status401Unauthorized => "15.5.2",
        StatusCodes.Status403Forbidden => "15.5.4",
        StatusCodes.Status404NotFound => "15.5.5",
        StatusCodes.Status409Conflict => "15.5.10",
        StatusCodes.Status413PayloadTooLarge => "15.5.14",
        StatusCodes.Status415UnsupportedMediaType => "15.5.16",
        _ => "15.6.1"
    }}";
}
