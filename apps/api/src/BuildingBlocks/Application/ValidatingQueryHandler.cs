using FluentValidation;

namespace PersonalHub.BuildingBlocks.Application;

// Handler'ı sarmalar; doğrulama handler'ın içinde değil burada çalışır (ADR 0011, madde 4).
internal sealed class ValidatingQueryHandler<TQuery, TResponse>(
    IQueryHandler<TQuery, TResponse> inner,
    IEnumerable<IValidator<TQuery>> validators) : IQueryHandler<TQuery, TResponse>
    where TQuery : IQuery<TResponse>
{
    public async Task<Result<TResponse>> HandleAsync(TQuery query, CancellationToken cancellationToken)
    {
        await UseCaseValidation.ValidateAsync(validators, query, cancellationToken);
        return await inner.HandleAsync(query, cancellationToken);
    }
}
