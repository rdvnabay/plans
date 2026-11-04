using FluentValidation;
using FluentValidation.Results;

namespace PersonalHub.BuildingBlocks.Application;

internal sealed class ValidatingQueryHandler<TQuery, TResult>(
    IQueryHandler<TQuery, TResult> inner,
    IValidator<TQuery>? validator) : IQueryHandler<TQuery, TResult>
    where TQuery : IQuery<TResult>
{
    public async Task<TResult> HandleAsync(TQuery query, CancellationToken cancellationToken)
    {
        if (validator is not null)
        {
            ValidationResult result = await validator.ValidateAsync(query, cancellationToken);
            if (!result.IsValid) throw new ValidationException(result.Errors);
        }

        return await inner.HandleAsync(query, cancellationToken);
    }
}
