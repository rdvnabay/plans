using FluentValidation;

namespace PersonalHub.BuildingBlocks.Application.Validation;

internal sealed class ValidationQueryHandlerDecorator<TQuery, TResponse>(
    IQueryHandler<TQuery, TResponse> innerHandler,
    IEnumerable<IValidator<TQuery>> validators) : IQueryHandler<TQuery, TResponse>
    where TQuery : IQuery<TResponse>
{
    public async Task<TResponse> HandleAsync(
        TQuery query,
        CancellationToken cancellationToken = default)
    {
        await ValidateAsync(query, cancellationToken);
        return await innerHandler.HandleAsync(query, cancellationToken);
    }

    private async Task ValidateAsync(
        TQuery query,
        CancellationToken cancellationToken)
    {
        var validatorList = validators as IReadOnlyList<IValidator<TQuery>> ?? validators.ToList();
        if (validatorList.Count == 0)
        {
            return;
        }

        var context = new ValidationContext<TQuery>(query);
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
