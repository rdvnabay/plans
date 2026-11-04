using Microsoft.Net.Http.Headers;
using Scalar.AspNetCore;

namespace PersonalHub.Api.Middleware;

/// <summary>
/// Sets the API security headers on every response. The header policy lives here so the pipeline
/// composition in <c>Program.cs</c> only orders middleware.
/// </summary>
public sealed class SecurityHeadersMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context)
    {
        var headers = context.Response.Headers;

        headers[HeaderNames.XContentTypeOptions] = "nosniff";
        headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
        headers[HeaderNames.XFrameOptions] = "DENY";

        // Varsayılan politika: API yanıtlarında katı CSP.
        headers[HeaderNames.ContentSecurityPolicy] =
            "default-src 'none'; frame-ancestors 'none'; base-uri 'none'";

        headers["Permissions-Policy"] =
            "camera=(), microphone=(), geolocation=()";

        // Yalnızca Scalar sayfası için geliştirme CSP politikası.
        if (context.Request.Path.StartsWithSegments("/scalar"))
        {
            context.Response.OnStarting(() =>
            {
                if (context.Items.TryGetValue(
                        ScalarOptions.NonceHttpContextItemKey,
                        out var nonce) &&
                    nonce is string nonceValue)
                {
                    headers[HeaderNames.ContentSecurityPolicy] =
                        $"default-src 'none'; " +
                        $"script-src 'self' 'nonce-{nonceValue}'; " +
                        "style-src 'self' 'unsafe-inline'; " +
                        "connect-src 'self' http://localhost:* ws://localhost:*; " +
                        "img-src 'self' data:; " +
                        "font-src 'self' data:; " +
                        "worker-src 'self' blob:; " +
                        "frame-ancestors 'none'; " +
                        "base-uri 'none'";
                }

                return Task.CompletedTask;
            });
        }

        await next(context);
    }
}
