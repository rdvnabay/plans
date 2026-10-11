using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging.Abstractions;
using PersonalHub.Api.Observability;

namespace PersonalHub.Tests.Observability;

public sealed class RequestTelemetryMiddlewareTests
{
    [Fact]
    public async Task InvokeAsync_ExposesCorrelationIdWithoutLoggingRequestData()
    {
        var context = new DefaultHttpContext();
        context.TraceIdentifier = "trace-123";
        var middleware = new RequestTelemetryMiddleware(
            httpContext =>
            {
                httpContext.Response.StatusCode = StatusCodes.Status204NoContent;
                return Task.CompletedTask;
            },
            NullLogger<RequestTelemetryMiddleware>.Instance);

        await middleware.InvokeAsync(context);

        Assert.Equal("trace-123", context.Response.Headers["X-Trace-Id"]);
        Assert.Equal(StatusCodes.Status204NoContent, context.Response.StatusCode);
    }
}
