using PersonalHub.BuildingBlocks.Validation;

namespace PersonalHub.Modules.Islam.Api;

public static class IslamEndpoints
{
    public const string GetSummaryRouteName = "GetIslamSummary";

    public static IEndpointRouteBuilder MapIslamEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var islam = endpoints.MapGroup("/api/v1/islam")
            .WithTags("Islam")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        islam.MapEndpoints(typeof(IslamEndpoints).Assembly);
        return endpoints;
    }
}
