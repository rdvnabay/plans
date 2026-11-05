using FluentValidation;
using FluentValidation.Results;

namespace PersonalHub.BuildingBlocks.Application.Validation;

internal sealed class ValidatingCommandHandler<TCommand>(
    ICommandHandler<TCommand> inner,
    IEnumerable<IValidator<TCommand>> validators) : ICommandHandler<TCommand>
    where TCommand : ICommand
{
    public async Task HandleAsync(TCommand command, CancellationToken cancellationToken)
    {
        var failures = await ValidateAsync(command, validators, cancellationToken);

        if (failures.Count > 0)
            throw new ValidationException(failures);

        await inner.HandleAsync(command, cancellationToken);
    }

    private static async Task<List<ValidationFailure>> ValidateAsync(
        TCommand command,
        IEnumerable<IValidator<TCommand>> validators,
        CancellationToken cancellationToken)
    {
        var failures = new List<ValidationFailure>();

        foreach (var validator in validators)
        {
            var result = await validator.ValidateAsync(command, cancellationToken);
            failures.AddRange(result.Errors);
        }

        return failures;
    }
}
