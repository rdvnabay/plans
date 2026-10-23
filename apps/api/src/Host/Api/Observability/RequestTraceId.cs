using System.Diagnostics;

namespace PersonalHub.Api.Observability;

public static class RequestTraceId
{
    /// <summary>Response header carrying the trace id; exposed to browser clients through CORS.</summary>
    public const string HeaderName = "X-Trace-Id";

    public static string Get(HttpContext context) =>
        Activity.Current?.TraceId.ToString() ?? context.TraceIdentifier;
}
