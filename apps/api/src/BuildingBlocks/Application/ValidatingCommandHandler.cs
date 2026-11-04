using FluentValidation;
using FluentValidation.Results;

namespace PersonalHub.BuildingBlocks.Application;

internal sealed class ValidatingCommandHandler<TCommand>(
    ICommandHandler<TCommand> inner,
    IValidator<TCommand>? validator) : ICommandHandler<TCommand>
    where TCommand : ICommand
{
    public async Task HandleAsync(TCommand command, CancellationToken cancellationToken)
    {
        await ValidateAsync(command, cancellationToken);
        await inner.HandleAsync(command, cancellationToken);
    }

    private async Task ValidateAsync(TCommand command, CancellationToken cancellationToken)
    {
        if (validator is null) return;

        ValidationResult result = await validator.ValidateAsync(command, cancellationToken);
        if (!result.IsValid) throw new ValidationException(result.Errors);
    }
}

internal sealed class ValidatingCommandHandler<TCommand, TResult>(
    ICommandHandler<TCommand, TResult> inner,
    IValidator<TCommand>? validator) : ICommandHandler<TCommand, TResult>
    where TCommand : ICommand<TResult>
{
    public async Task<TResult> HandleAsync(TCommand command, CancellationToken cancellationToken)
    {
        if (validator is not null)
        {
            ValidationResult result = await validator.ValidateAsync(command, cancellationToken);
            if (!result.IsValid) throw new ValidationException(result.Errors);
        }

        return await inner.HandleAsync(command, cancellationToken);
    }
}
