using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.RecurringPlans.Api.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Commands.UpdateRecurringPlanFrom;
using PersonalHub.Modules.RecurringPlans.Application.Inputs;

namespace PersonalHub.Modules.RecurringPlans.Api.Endpoints.UpdateRecurringPlan;

internal static class UpdateRecurringPlanEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromQuery] DateOnly? from,
        [FromBody] UpdateRecurringPlanRequest request,
        [FromServices] UpdateRecurringPlanFromCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var input = new UpdateRecurringPlanInput(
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
            request.Category,
            request.NewPlanId,
            request.EndDate,
            request.SingleActivityId);

        var result = await handler.HandleAsync(
            new UpdateRecurringPlanFromCommand(currentUser.Id, id, from, input),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}
