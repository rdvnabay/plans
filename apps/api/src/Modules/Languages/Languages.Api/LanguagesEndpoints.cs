namespace PersonalHub.Modules.Languages.Api;

public static class LanguagesEndpoints
{
    private const string BaseRoute = "/api/v1/languages";

    public static IEndpointRouteBuilder MapLanguagesEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var languages = endpoints.MapGroup(BaseRoute)
            .WithTags("Languages");
        languages.AddEndpointFilter<RequestValidationEndpointFilter>();
        languages.MapEndpoints(typeof(LanguagesEndpoints).Assembly);

        return endpoints;
    }
}
