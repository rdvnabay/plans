namespace PersonalHub.Api.Configuration;

public sealed class FrontendCorsOptions
{
    public const string SectionName = "Cors";

    public string[] AllowedOrigins { get; set; } = [];

    public static bool AreOriginsValid(FrontendCorsOptions options) =>
        options.AllowedOrigins.All(origin =>
            Uri.TryCreate(origin, UriKind.Absolute, out var uri) &&
            uri.Scheme is Uri.UriSchemeHttp or Uri.UriSchemeHttps &&
            origin != "*");
}
