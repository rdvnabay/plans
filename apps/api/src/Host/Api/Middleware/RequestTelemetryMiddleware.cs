using System.Diagnostics;
using PersonalHub.Api.Observability;

namespace PersonalHub.Api.Middleware;

/// <summary>Logs request timing and correlation without recording paths, query strings or bodies.</summary>
public sealed class RequestTelemetryMiddleware(
    RequestDelegate next,
    ILogger<RequestTelemetryMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        var startedAt = Stopwatch.GetTimestamp();
        var traceId = RequestTraceId.Get(context);
        context.Response.Headers[RequestTraceId.HeaderName] = traceId;

        try
        {
            await next(context);
        }
        finally
        {
            logger.LogInformation(
                "HTTP request completed with status {StatusCode} in {ElapsedMilliseconds} ms. TraceId: {TraceId}",
                context.Response.StatusCode,
                Stopwatch.GetElapsedTime(startedAt).TotalMilliseconds,
                traceId);
        }
    }
}
