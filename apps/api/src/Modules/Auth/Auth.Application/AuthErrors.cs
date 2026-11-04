using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Auth.Application;

/// <summary>
/// Auth modülünün kararlı hata kodları. Kodlar API sözleşmesidir; yayımlandıktan sonra değiştirilmez ve yeniden
/// kullanılmaz. Kullanıcı metni istemcide <c>code</c> üzerinden üretilir; sunucu yalnız varsayılan dildeki
/// <c>title</c>/<c>detail</c> yedeğini döndürür (API-20).
/// </summary>
public static class AuthErrors
{
    /// <remarks>401; e-posta veya şifre hatalı. Hesabın varlığını ele vermemek için tek kod kullanılır.</remarks>
    public static readonly Error InvalidCredentials =
        new("Auth.Credentials.Invalid", "The e-mail or password is incorrect.", ErrorType.Unauthorized);

    /// <remarks>429; çok fazla hatalı deneme, hesap geçici olarak kilitli.</remarks>
    public static readonly Error LockedOut =
        new("Auth.Account.LockedOut", "Too many failed attempts; the account is temporarily locked.", ErrorType.TooManyRequests);

    /// <remarks>401; yenileme anahtarı geçersiz veya süresi dolmuş.</remarks>
    public static readonly Error SessionExpired =
        new("Auth.Session.Expired", "The session has expired.", ErrorType.Unauthorized);

    /// <remarks>401; istek kimliği yok veya hesap artık bulunmuyor.</remarks>
    public static readonly Error Unauthenticated =
        new("Auth.Unauthenticated", "Authentication is required.", ErrorType.Unauthorized);

    /// <remarks>400; e-postayla gönderilen kısa kod geçersiz veya süresi dolmuş.</remarks>
    public static readonly Error InvalidCode =
        new("Auth.Code.Invalid", "The code is invalid or expired.", ErrorType.Validation);

    /// <remarks>404; bu kurulumda Google ile giriş kapalı.</remarks>
    public static readonly Error GoogleNotConfigured =
        new("Auth.Google.NotConfigured", "Google sign-in is not enabled.", ErrorType.NotFound);

    /// <remarks>401; Google kimlik belirteci doğrulanamadı veya e-posta doğrulanmamış.</remarks>
    public static readonly Error GoogleIdentityRejected =
        new("Auth.Google.IdentityRejected", "The Google identity could not be verified.", ErrorType.Unauthorized);

    /// <remarks>401; Google ile yeni hesap oluşturulamadı.</remarks>
    public static readonly Error GoogleAccountCreationFailed =
        new("Auth.Google.AccountCreationFailed", "The account could not be created with Google.", ErrorType.Unauthorized);

    /// <remarks>401; Google hesabı mevcut hesaba bağlanamadı.</remarks>
    public static readonly Error GoogleLinkFailed =
        new("Auth.Google.LinkFailed", "The Google account could not be linked.", ErrorType.Unauthorized);
}
