using Microsoft.AspNetCore.Localization;

namespace PersonalHub.Api.Configuration;

/// <summary>
/// Diller arası metinlerin hangi dillerde sunulduğunu belirler. `Accept-Language` başlığı desteklenen bir dil
/// içermiyorsa varsayılan dil kullanılır.
/// </summary>
public static class RequestLocalizationExtensions
{
    public const string DefaultCulture = "tr";

    private static readonly string[] SupportedCultures = [DefaultCulture, "en"];

    public static IServiceCollection AddPersonalHubRequestLocalization(this IServiceCollection services)
    {
        return services.Configure<RequestLocalizationOptions>(options =>
        {
            options.SetDefaultCulture(DefaultCulture);
            options.AddSupportedCultures(SupportedCultures);
            options.AddSupportedUICultures(SupportedCultures);
        });
    }
}
