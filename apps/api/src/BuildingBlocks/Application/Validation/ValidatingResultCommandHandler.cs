using FluentValidation;

namespace PersonalHub.BuildingBlocks.Application.Validation;

internal sealed class ValidatingResultCommandHandler<TCommand, TResult>(
    ICommandHandler<TCommand, TResult> inner,
    IEnumerable<IValidator<TCommand>> validators) : ICommandHandler<TCommand, TResult>
    where TCommand : ICommand<TResult>
{
    public async Task<TResult> HandleAsync(TCommand command, CancellationToken cancellationToken)
    {
        var failures = await ValidatorExecutor.ValidateAsync(command, validators, cancellationToken);

        if (failures.Count > 0)
            throw new ValidationException(failures);

        return await inner.HandleAsync(command, cancellationToken);
    }
}
