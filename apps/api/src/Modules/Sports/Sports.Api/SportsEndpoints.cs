namespace PersonalHub.Modules.Sports.Api;

public static class SportsEndpoints
{
    private const string BaseRoute = "/api/v1/sports";

    public static IEndpointRouteBuilder MapSportsEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var sports = endpoints
            .MapGroup(BaseRoute)
            .WithTags("Sports")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        sports.MapEndpoints(typeof(SportsEndpoints).Assembly);

        return endpoints;
    }
}
