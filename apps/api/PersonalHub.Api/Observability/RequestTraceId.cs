using System.Diagnostics;

namespace PersonalHub.Api.Observability;

public static class RequestTraceId
{
    public static string Get(HttpContext context) =>
        Activity.Current?.TraceId.ToString() ?? context.TraceIdentifier;
}
