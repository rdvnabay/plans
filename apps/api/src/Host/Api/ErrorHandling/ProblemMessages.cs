using System.Globalization;
using System.Resources;
using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Api.ErrorHandling;

/// <summary>
/// ProblemDetails yanıtlarında kullanıcıya gösterilen metinlerin tek kaynağı (API-20).
/// <para>
/// Metinler <c>Resources/ProblemMessages.resx</c> içindedir; varsayılan (nötr) kaynak Türkçedir ve
/// <c>ProblemMessages.en.resx</c> İngilizceyi sağlar. Dil <c>Accept-Language</c> başlığından seçilir; desteklenmeyen
/// dilde Türkçe metin döner. <c>code</c> dilden bağımsızdır, yalnız <c>title</c> ve <c>detail</c> çevrilir.
/// </para>
/// <para>
/// Çerçeve metinleri <see cref="ProblemText"/> üyeleriyle, hataya özel metinler ise <c>{code}.Title</c> ve
/// <c>{code}.Detail</c> anahtarlarıyla aranır. Kodun özel metni yoksa türün varsayılanı kullanılır, böylece yeni kod
/// eklemek katalog değişikliği gerektirmez.
/// </para>
/// </summary>
internal static class ProblemMessages
{
    private static readonly ResourceManager Resources =
        new("PersonalHub.Api.Resources.ProblemMessages", typeof(ProblemMessages).Assembly);

    /// <summary>Hatanın başlığı ve ayrıntısı: koda özel metin varsa o, yoksa türün varsayılanı.</summary>
    public static (string Title, string Detail) For(Error error)
    {
        ArgumentNullException.ThrowIfNull(error);

        var (title, detail) = ForType(error.Type);
        return (Find($"{error.Code}.Title") ?? title, Find($"{error.Code}.Detail") ?? detail);
    }

    /// <summary>Hata türünün varsayılan başlığı ve ayrıntısı.</summary>
    public static (string Title, string Detail) ForType(ErrorType type) => type switch
    {
        ErrorType.Validation => (Get(ProblemText.ValidationTitle), Get(ProblemText.ValidationDetail)),
        ErrorType.Rule => (Get(ProblemText.RuleTitle), Get(ProblemText.RuleDetail)),
        ErrorType.Unauthorized => (Get(ProblemText.UnauthorizedTitle), Get(ProblemText.UnauthorizedDetail)),
        ErrorType.Forbidden => (Get(ProblemText.ForbiddenTitle), Get(ProblemText.ForbiddenDetail)),
        ErrorType.NotFound => (Get(ProblemText.NotFoundTitle), Get(ProblemText.NotFoundDetail)),
        ErrorType.Conflict => (Get(ProblemText.ConflictTitle), Get(ProblemText.ConflictDetail)),
        ErrorType.TooManyRequests => (Get(ProblemText.TooManyRequestsTitle), Get(ProblemText.TooManyRequestsDetail)),
        _ => (Get(ProblemText.UnexpectedTitle), Get(ProblemText.UnexpectedDetail)),
    };

    /// <summary>İş hatası dışındaki durum kodları (okunamayan istek, 413, 415) için başlık ve ayrıntı.</summary>
    public static (string Title, string Detail) ForStatus(int status) => status switch
    {
        StatusCodes.Status413PayloadTooLarge => (Get(ProblemText.PayloadTooLargeTitle), Get(ProblemText.PayloadTooLargeDetail)),
        StatusCodes.Status415UnsupportedMediaType => (Get(ProblemText.UnsupportedMediaTypeTitle), Get(ProblemText.UnsupportedMediaTypeDetail)),
        < StatusCodes.Status500InternalServerError => (Get(ProblemText.BadRequestTitle), Get(ProblemText.UnreadableDetail)),
        _ => (Get(ProblemText.UnexpectedTitle), Get(ProblemText.UnexpectedDetail)),
    };

    public static string Get(ProblemText text) => Find(text.ToString()) ?? text.ToString();

    public static string? Find(string key) => Resources.GetString(key, CultureInfo.CurrentUICulture);
}
