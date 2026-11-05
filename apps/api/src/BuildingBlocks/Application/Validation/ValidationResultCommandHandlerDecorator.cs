using FluentValidation;

namespace PersonalHub.BuildingBlocks.Application.Validation;

internal sealed class ValidationResultCommandHandlerDecorator<TCommand, TResult>(
    ICommandHandler<TCommand, TResult> innerHandler,
    IEnumerable<IValidator<TCommand>> validators) : ICommandHandler<TCommand, TResult>
    where TCommand : ICommand<TResult>
{
    public async Task<TResult> HandleAsync(
        TCommand command,
        CancellationToken cancellationToken = default)
    {
        await ValidateAsync(command, cancellationToken);
        return await innerHandler.HandleAsync(command, cancellationToken);
    }

    private async Task ValidateAsync(
        TCommand command,
        CancellationToken cancellationToken)
    {
        var validatorList = validators as IReadOnlyList<IValidator<TCommand>> ?? validators.ToList();
        if (validatorList.Count == 0)
        {
            return;
        }

        var context = new ValidationContext<TCommand>(command);
        var validationResults = await Task.WhenAll(
            validatorList.Select(validator => validator.ValidateAsync(context, cancellationToken)));

        var failures = validationResults
            .SelectMany(result => result.Errors)
            .Where(failure => failure != null)
            .ToList();

        if (failures.Count > 0)
        {
            throw new ValidationException(failures);
        }
    }
}
