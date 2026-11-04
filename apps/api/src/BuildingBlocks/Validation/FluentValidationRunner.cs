using FluentValidation;
using FluentValidation.Results;
using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.BuildingBlocks.Validation;

/// <summary>
/// Resolves and executes FluentValidation validators for request arguments.
/// This runner is shared by MVC and Minimal API adapters.
/// </summary>
public sealed class FluentValidationRunner(IServiceProvider serviceProvider)
{
    public async Task<IReadOnlyList<ValidationFailure>> ValidateAsync(
        IEnumerable<object?> arguments,
        CancellationToken cancellationToken)
    {
        var failures = new List<ValidationFailure>();

        foreach (var argument in arguments)
        {
            if (argument is null)
            {
                continue;
            }

            var argumentType = argument.GetType();
            var validatorType = typeof(IValidator<>).MakeGenericType(argumentType);
            var validators = serviceProvider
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
                var result = await validator.ValidateAsync(validationContext, cancellationToken);
                failures.AddRange(result.Errors);
            }
        }

        return failures;
    }
}
