using FluentValidation;
using FluentValidation.Results;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

public sealed class RequestValidationFilter : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(
        EndpointFilterInvocationContext context,
        EndpointFilterDelegate next)
    {
        var failures = new List<ValidationFailure>();

        foreach (var argument in context.Arguments)
        {
            if (argument is null)
            {
                continue;
            }

            var argumentType = argument.GetType();
            var validatorType = typeof(IValidator<>).MakeGenericType(argumentType);
            var validators = context.HttpContext.RequestServices
                .GetServices(validatorType)
                .Cast<IValidator>()
                .ToArray();

            if (validators.Length == 0)
            {
                continue;
            }

            var validationContextType = typeof(ValidationContext<>).MakeGenericType(argumentType);

            if (Activator.CreateInstance(validationContextType, argument)
                is not IValidationContext validationContext)
            {
                continue;
            }

            foreach (var validator in validators)
            {
                var result = await validator.ValidateAsync(
                    validationContext,
                    context.HttpContext.RequestAborted);

                failures.AddRange(result.Errors);
            }
        }

        if (failures.Count > 0)
        {
            throw new ValidationException(failures);
        }

        return await next(context);
    }
}