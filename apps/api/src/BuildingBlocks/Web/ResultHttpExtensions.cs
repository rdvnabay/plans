using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.BuildingBlocks.Web;

public static class ResultHttpExtensions
{
    /// <summary>Başarıda <paramref name="onSuccess"/> (varsayılan 204), hatada ProblemDetails.</summary>
    public static IActionResult ToActionResult(this Result result, Func<IActionResult>? onSuccess = null)
    {
        ArgumentNullException.ThrowIfNull(result);

        return result.IsSuccess
            ? onSuccess?.Invoke() ?? new NoContentResult()
            : result.Error.ToProblem();
    }

    /// <summary>Başarıda <paramref name="onSuccess"/> (varsayılan 200 + değer), hatada ProblemDetails.</summary>
    public static IActionResult ToActionResult<T>(this Result<T> result, Func<T, IActionResult>? onSuccess = null)
    {
        ArgumentNullException.ThrowIfNull(result);

        return result.IsSuccess
            ? onSuccess?.Invoke(result.Value) ?? new OkObjectResult(result.Value)
            : result.Error.ToProblem();
    }

    public static IActionResult ToProblem(this Error error)
    {
        ArgumentNullException.ThrowIfNull(error);
        return new ErrorActionResult(error);
    }
}
