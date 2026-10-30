namespace PersonalHub.BuildingBlocks.Application;

/// <summary>Okuma use case'inin tek handler'ı; sonuç her zaman <see cref="Result{T}"/> ile döner.</summary>
public interface IQueryHandler<in TQuery, TResponse> where TQuery : IQuery<TResponse>
{
    Task<Result<TResponse>> HandleAsync(TQuery query, CancellationToken cancellationToken);
}
