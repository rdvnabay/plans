namespace PersonalHub.BuildingBlocks.Application;

/// <summary>Marker for use case queries that return a typed response.</summary>
public interface IQuery<out TResponse>
{
}
