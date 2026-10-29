using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.BuildingBlocks.Web;

/// <summary>Error'u RFC 9457 ProblemDetails'e çevirir; kullanıcı metnini istemci koddan üretir.</summary>
internal static class ErrorProblemDetails
{
    public static ProblemDetails Create(Error error)
    {
        ArgumentNullException.ThrowIfNull(error);

        var status = ToStatusCode(error.Type);
        var (title, detail) = TextFor(error.Type, status);
        var problem = new ProblemDetails
        {
            Status = status,
            Title = title,
            Detail = detail,
            Type = ProblemDefaults.TypeFor(status)
        };

        problem.Extensions["code"] = error.Code;

        if (error.Params is { Count: > 0 })
        {
            problem.Extensions["params"] = error.Params;
        }

        return problem;
    }

    private static int ToStatusCode(ErrorType type) => type switch
    {
        ErrorType.Validation or ErrorType.Rule => StatusCodes.Status400BadRequest,
        ErrorType.Unauthorized => StatusCodes.Status401Unauthorized,
        ErrorType.Forbidden => StatusCodes.Status403Forbidden,
        ErrorType.NotFound => StatusCodes.Status404NotFound,
        ErrorType.Conflict => StatusCodes.Status409Conflict,
        _ => StatusCodes.Status500InternalServerError
    };

    // İstemci kodu çevirene kadar eski istemciler Türkçe başlığı ve ayrıntıyı gösterir (API-02).
    private static (string Title, string Detail) TextFor(ErrorType type, int status) => type switch
    {
        ErrorType.Validation => ("İstek doğrulaması başarısız oldu.", "Gönderilen alanları kontrol edin."),
        ErrorType.Rule => ("İşleme izin verilmiyor.", "Kaydın mevcut durumu bu işleme izin vermiyor."),
        _ => status switch
        {
            StatusCodes.Status401Unauthorized => ("Kimlik doğrulaması gerekli.", "Oturum açıp tekrar deneyin."),
            StatusCodes.Status403Forbidden => ("Bu işlem için yetkiniz yok.", "Bu kaynağa erişim izniniz bulunmuyor."),
            StatusCodes.Status404NotFound => ("Kayıt bulunamadı.", "İstenen kaynak bulunamadı."),
            StatusCodes.Status409Conflict => ("Kayıt başka bir yerde değişti.", "Güncel hali alıp tekrar deneyin."),
            _ => ("Beklenmeyen bir hata oluştu.", "İşlem şu anda tamamlanamıyor.")
        }
    };
}
