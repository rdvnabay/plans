using PersonalHub.Modules.Users.Api.Contracts;
using PersonalHub.Modules.Users.Application.Commands.UpdateExamPreparation;

namespace PersonalHub.Modules.Users.Api.Endpoints;

internal sealed class UpdateExamPreparationPreferencesEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/api/v1/user-preferences/exam-preparation", HandleAsync)
            .WithTags("User Preferences");
    }

    private static async Task<IResult> HandleAsync(
        UpdateExamPreparationPreferencesRequest request,
        ICommandHandler<UpdateExamPreparationPreferencesCommand, ExamPreparationPreferencesResponse?> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out _))
        {
            return TypedResults.Forbid();
        }

        var result = await handler.HandleAsync(
            new UpdateExamPreparationPreferencesCommand(
                currentUser.Id,
                request.ExamType,
                request.TargetNet,
                request.ExamDate),
            cancellationToken);

        return result is null
            ? TypedResults.Unauthorized()
            : TypedResults.Ok(new { data = result });
    }
}
