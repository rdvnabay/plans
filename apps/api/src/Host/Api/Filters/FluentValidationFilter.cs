using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using PersonalHub.Api.ErrorHandling;
using PersonalHub.Api.Observability;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Api.Filters;

public sealed class FluentValidationFilter(FluentValidationRunner validationRunner) : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var failures = await validationRunner.ValidateAsync(
            context.ActionArguments.Values,
            context.HttpContext.RequestAborted);

        if (failures.Count == 0)
        {
            await next();
            return;
        }

        var errors = failures
            .GroupBy(failure => failure.PropertyName, StringComparer.Ordinal)
            .ToDictionary(
                group => group.Key,
                group => group.Select(failure => failure.ErrorMessage).Distinct(StringComparer.Ordinal).ToArray(),
                StringComparer.Ordinal);
        var (title, detail) = ProblemMessages.ForType(ErrorType.Validation);
        var problem = new ValidationProblemDetails(errors)
        {
            Status = StatusCodes.Status400BadRequest,
            Title = title,
            Detail = detail,
            Type = ProblemDefaults.TypeFor(StatusCodes.Status400BadRequest),
            Instance = context.HttpContext.Request.Path
        };
        problem.Extensions["traceId"] = RequestTraceId.Get(context.HttpContext);
        problem.Extensions["code"] = CommonErrors.ValidationFailed.Code;

        context.Result = new ObjectResult(problem)
        {
            StatusCode = StatusCodes.Status400BadRequest,
            ContentTypes = { "application/problem+json" }
        };
    }
}
