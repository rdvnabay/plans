using System.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.BuildingBlocks.Web;

/// <summary>
/// Error'u ProblemDetails olarak yazar. <see cref="IProblemDetailsService"/> üzerinden yazıldığı için
/// host'un <c>AddProblemDetails</c> özelleştirmeleri (traceId vb.) bu yanıtlara da uygulanır.
/// </summary>
internal sealed class ErrorActionResult(Error error) : IActionResult
{
    public async Task ExecuteResultAsync(ActionContext context)
    {
        ArgumentNullException.ThrowIfNull(context);

        var problem = ErrorProblemDetails.Create(error);
        var httpContext = context.HttpContext;
        httpContext.Response.StatusCode = problem.Status!.Value;
        problem.Extensions.TryAdd("traceId", Activity.Current?.TraceId.ToString() ?? httpContext.TraceIdentifier);

        var written = await httpContext.RequestServices
            .GetRequiredService<IProblemDetailsService>()
            .TryWriteAsync(new ProblemDetailsContext { HttpContext = httpContext, ProblemDetails = problem })
            .ConfigureAwait(false);

        if (!written)
        {
            // Accept başlığı JSON problem kabul etmiyorsa bile gövdeyi yaz.
            await httpContext.Response.WriteAsJsonAsync(
                problem,
                options: null,
                contentType: "application/problem+json",
                httpContext.RequestAborted).ConfigureAwait(false);
        }
    }
}
