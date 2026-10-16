namespace PersonalHub.Api.Configuration;

public sealed class FrontendCorsOptions
{
    public const string SectionName = "Cors";

    public string[] AllowedOrigins { get; set; } = [];

    public static bool AreOriginsValid(FrontendCorsOptions options) =>
        options.AllowedOrigins.All(static origin =>
            Uri.TryCreate(origin, UriKind.Absolute, out var uri) &&
            uri.Scheme is "http" or "https" &&
            !string.Equals(origin, "*", StringComparison.Ordinal) &&
            string.Equals(uri.AbsolutePath, "/", StringComparison.Ordinal) &&
            string.IsNullOrEmpty(uri.UserInfo) &&
            string.IsNullOrEmpty(uri.Query) &&
            string.IsNullOrEmpty(uri.Fragment));
}
