using Microsoft.AspNetCore.Http;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Api;

/// <summary>
/// The single place that turns an <see cref="AuthResult"/> into HTTP: status codes, Turkish Problem Details
/// titles and messages. Messages stay deliberately generic so responses never reveal which accounts exist.
/// </summary>
internal static class AuthHttpResult
{
    private const string ValidationTitle = "İstek doğrulaması başarısız oldu.";
    private const string CredentialsTitle = "Giriş başarısız";
    private const string InvalidCredentialsDetail = "E-posta veya şifre hatalı.";
    private const string SessionExpiredDetail = "Oturumun süresi doldu. Lütfen yeniden giriş yap.";
    private const string LockedOutTitle = "Çok fazla deneme";
    private const string LockedOutDetail = "Çok fazla hatalı deneme yapıldı. Birkaç dakika sonra tekrar dene.";
    private const string InvalidCodeTitle = "Kod doğrulanamadı";
    private const string InvalidCodeDetail = "Kod geçersiz ya da süresi dolmuş. Yeni kod isteyebilirsin.";
    private const string GoogleDisabledTitle = "Google ile giriş kapalı.";
    private const string GoogleIdentityDetail = "Google hesabı doğrulanamadı. Tekrar dene.";
    private const string GoogleCreationDetail = "Google hesabıyla hesap oluşturulamadı.";
    private const string GoogleLinkDetail = "Google hesabı bağlanamadı.";

    /// <summary>Sign-in use cases answer 200 with the token pair.</summary>
    internal static IResult ToTokensResult(AuthResult result) =>
        result.IsSuccess ? Results.Ok(result.Tokens) : Problem(result);

    /// <summary>Use cases that only change state answer 204 on success.</summary>
    internal static IResult ToCompletedResult(AuthResult result) =>
        result.IsSuccess ? Results.NoContent() : Problem(result);

    private static IResult Problem(AuthResult result) => result.Failure switch
    {
        AuthFailure.Validation => Results.ValidationProblem(GroupByField(result.Errors), title: ValidationTitle),
        AuthFailure.InvalidCredentials => Unauthorized(InvalidCredentialsDetail),
        AuthFailure.LockedOut => Results.Problem(statusCode: StatusCodes.Status429TooManyRequests, title: LockedOutTitle, detail: LockedOutDetail),
        AuthFailure.SessionExpired => Unauthorized(SessionExpiredDetail),
        AuthFailure.GoogleNotConfigured => Results.Problem(statusCode: StatusCodes.Status404NotFound, title: GoogleDisabledTitle),
        AuthFailure.GoogleIdentityRejected => Unauthorized(GoogleIdentityDetail),
        AuthFailure.GoogleAccountCreationFailed => Unauthorized(GoogleCreationDetail),
        AuthFailure.GoogleLinkFailed => Unauthorized(GoogleLinkDetail),
        AuthFailure.InvalidCode => Results.Problem(statusCode: StatusCodes.Status400BadRequest, title: InvalidCodeTitle, detail: InvalidCodeDetail),
        _ => Results.Unauthorized(),
    };

    private static IResult Unauthorized(string detail) =>
        Results.Problem(statusCode: StatusCodes.Status401Unauthorized, title: CredentialsTitle, detail: detail);

    private static Dictionary<string, string[]> GroupByField(IReadOnlyList<AuthFieldError>? errors) =>
        (errors ?? [])
            .GroupBy(error => error.Field, StringComparer.Ordinal)
            .ToDictionary(group => group.Key, group => group.Select(error => error.Message).Distinct(StringComparer.Ordinal).ToArray(), StringComparer.Ordinal);
}
