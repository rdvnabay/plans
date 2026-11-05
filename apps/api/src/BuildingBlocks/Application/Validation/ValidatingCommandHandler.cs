using FluentValidation;

namespace PersonalHub.BuildingBlocks.Application.Validation;

internal sealed class ValidatingCommandHandler<TCommand>(
    ICommandHandler<TCommand> inner,
    IEnumerable<IValidator<TCommand>> validators) : ICommandHandler<TCommand>
    where TCommand : ICommand
{
    public async Task HandleAsync(TCommand command, CancellationToken cancellationToken)
    {
        var failures = await ValidatorExecutor.ValidateAsync(command, validators, cancellationToken);

        if (failures.Count > 0)
            throw new ValidationException(failures);

        await inner.HandleAsync(command, cancellationToken);
    }
}
