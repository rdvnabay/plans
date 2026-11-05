namespace PersonalHub.BuildingBlocks.Application;

/// <summary>Defines a handler for a query that returns a typed response.</summary>
public interface IQueryHandler<in TQuery, TResponse>
    where TQuery : IQuery<TResponse>
{
    Task<TResponse> HandleAsync(
        TQuery query,
        CancellationToken cancellationToken = default);
}
