using System.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Sports.Application.Commands.UpdateSportsPreferences;

namespace PersonalHub.Modules.Sports.Api.Endpoints.UpdateSportsPreferences;

internal static class UpdateSportsPreferencesEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] UpdateSportsPreferencesRequest? request,
        [FromServices] UpdateSportsPreferencesCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        HttpContext httpContext,
        CancellationToken cancellationToken)
    {
        if (request is null)
        {
            var problem = new ValidationProblemDetails(new Dictionary<string, string[]>
            {
                ["request"] = ["İstek gövdesi boş olamaz."]
            })
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "İstek doğrulaması başarısız oldu.",
                Type = "https://tools.ietf.org/html/rfc9110#section-15.5.1",
                Instance = httpContext.Request.Path
            };

            problem.Extensions["traceId"] =
                Activity.Current?.TraceId.ToString() ?? httpContext.TraceIdentifier;

            return Results.Json(
                problem,
                statusCode: StatusCodes.Status400BadRequest,
                contentType: "application/problem+json");
        }

        var preferences = await handler.HandleAsync(
            new UpdateSportsPreferencesCommand(
                currentUser.Id,
                request.WeeklyMinutesGoal,
                request.Plans.Select(plan =>
                    new SportsPlanPreference(plan.Id, plan.Branch, plan.Weekdays, plan.Minutes)).ToArray()),
            cancellationToken);

        return preferences is null
            ? Results.Unauthorized()
            : Results.Ok(new { data = preferences });
    }
}