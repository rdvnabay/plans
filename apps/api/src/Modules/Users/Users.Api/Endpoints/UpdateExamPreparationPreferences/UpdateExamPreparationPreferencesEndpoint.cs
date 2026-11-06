using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Users.Api.Contracts;
using PersonalHub.Modules.Users.Application.Commands.UpdateExamPreparation;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Api.Endpoints.UpdateExamPreparationPreferences;

internal static class UpdateExamPreparationPreferencesEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] UpdateExamPreparationPreferencesRequest request,
        [FromServices] ICommandHandler<UpdateExamPreparationPreferencesCommand, ExamPreparationPreferencesResponse?> handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out _))
        {
            return Results.Forbid();
        }

        var result = await handler.HandleAsync(
            new UpdateExamPreparationPreferencesCommand(
                currentUser.Id,
                request.ExamType,
                request.TargetNet,
                request.ExamDate),
            cancellationToken);

        return result is null
            ? Results.Unauthorized()
            : Results.Ok(new { data = result });
    }
}
