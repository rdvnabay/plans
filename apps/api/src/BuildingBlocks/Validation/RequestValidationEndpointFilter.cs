using FluentValidation;
using Microsoft.AspNetCore.Http;

namespace PersonalHub.BuildingBlocks.Validation;

/// <summary>
/// Validates Minimal API request arguments and delegates validation failures to the host exception handler.
/// </summary>
public sealed class RequestValidationEndpointFilter(FluentValidationRunner validationRunner) : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(
        EndpointFilterInvocationContext context,
        EndpointFilterDelegate next)
    {
        var failures = await validationRunner.ValidateAsync(
            context.Arguments,
            context.HttpContext.RequestAborted);

        if (failures.Count > 0)
        {
            throw new ValidationException(failures);
        }

        return await next(context);
    }
}
