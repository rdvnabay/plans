using PersonalHub.BuildingBlocks.Validation;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

public static class ExamsEndpoints
{
    public const string CurriculumRoute = "GetExamCurriculum";
    public const string MockExamsRoute = "GetMockExams";
    public const string GoalsRoute = "GetExamGoals";

    public static IEndpointRouteBuilder MapExamsEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var exams = endpoints.MapGroup("/api/v1/exams")
            .WithTags("Exams");

        exams.AddEndpointFilter<RequestValidationEndpointFilter>();
        exams.MapEndpoints(typeof(ExamsEndpoints).Assembly);

        return endpoints;
    }
}
