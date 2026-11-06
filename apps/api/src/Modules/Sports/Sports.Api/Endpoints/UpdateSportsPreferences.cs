using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Sports.Application.Commands.UpdateSportsPreferences;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Api.Endpoints;

internal sealed record UpdateSportsPreferencesRequest(
    int? WeeklyMinutesGoal,
    IReadOnlyList<SportPlanPreferenceResponse>? Plans);

internal sealed class UpdateSportsPreferencesEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/preferences", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        UpdateSportsPreferencesRequest? request,
        ICommandHandler<UpdateSportsPreferencesCommand, SportsPreferencesResponse?> handler,
        ICurrentUser currentUser,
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

        var plans = request.Plans?.Select(plan =>
            new SportsPlanPreference(plan.Id, plan.Branch, plan.Weekdays, plan.Minutes)).ToArray();

        var command = new UpdateSportsPreferencesCommand(
            currentUser.Id,
            request.WeeklyMinutesGoal,
            plans!);

        var preferences = await handler.HandleAsync(command, cancellationToken);

        return preferences is null
            ? Results.Unauthorized()
            : Results.Ok(new { data = preferences });
    }
}
