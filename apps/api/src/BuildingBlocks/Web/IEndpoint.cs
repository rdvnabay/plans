using Microsoft.AspNetCore.Routing;

namespace PersonalHub.BuildingBlocks.Web;

/// <summary>Represents a Minimal API endpoint that can be discovered and mapped by its module.</summary>
public interface IEndpoint
{
    void MapEndpoint(IEndpointRouteBuilder app);
}
