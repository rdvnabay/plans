using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.RecurringPlans.Api.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Commands.CreateRecurringPlan;
using PersonalHub.Modules.RecurringPlans.Application.Inputs;

namespace PersonalHub.Modules.RecurringPlans.Api.Endpoints.CreateRecurringPlan;

internal static class CreateRecurringPlanEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] CreateRecurringPlanRequest request,
        [FromServices] CreateRecurringPlanCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var input = new CreateRecurringPlanInput(
            request.Title,
            request.Type,
            request.Weekdays,
            request.Start,
            request.End,
            request.Note,
            request.LinkedBookId,
            request.LinkedBookTitle,
            request.SourceRecordId,
            request.SourceModuleKey,
            request.SourceLabel,
            request.ExamType,
            request.TargetUnit,
            request.TargetValue,
            request.StartDate,
            request.EndDate,
            request.ReplaceActivityId,
            request.Category,
            request.Id);

        var result = await handler.HandleAsync(
            new CreateRecurringPlanCommand(currentUser.Id, input),
            cancellationToken);

        return Results.Created(
            $"/api/v1/recurring-plans/{result.Plan!.Id}",
            new { data = result });
    }
}
