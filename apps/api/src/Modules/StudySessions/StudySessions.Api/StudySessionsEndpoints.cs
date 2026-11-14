namespace PersonalHub.Modules.StudySessions.Api;

public static class StudySessionsEndpoints
{
    private const string BaseRoute = "/api/v1/sessions";

    public static IEndpointRouteBuilder MapStudySessionsEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var sessions = endpoints.MapGroup(BaseRoute)
            .WithTags("StudySessions");
        sessions.AddEndpointFilter<RequestValidationEndpointFilter>();
        sessions.MapEndpoints(typeof(StudySessionsEndpoints).Assembly);

        return endpoints;
    }
}
