namespace PersonalHub.Modules.Tech.Api;

public static class TechEndpoints
{
    private const string BaseRoute = "/api/v1/tech";

    public static IEndpointRouteBuilder MapTechEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var tech = endpoints.MapGroup(BaseRoute).WithTags("Tech");
        tech.AddEndpointFilter<RequestValidationEndpointFilter>();
        tech.MapEndpoints(typeof(TechEndpoints).Assembly);
        return endpoints;
    }
}
