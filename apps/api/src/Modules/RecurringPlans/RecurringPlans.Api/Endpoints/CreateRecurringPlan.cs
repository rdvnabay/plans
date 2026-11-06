using PersonalHub.Modules.RecurringPlans.Application.Commands.CreateRecurringPlan;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Inputs;

namespace PersonalHub.Modules.RecurringPlans.Api.Endpoints;

internal sealed record CreateRecurringPlanRequest(
    string Title,
    string Type,
    IReadOnlyList<int> Weekdays,
    string? Start = null,
    string? End = null,
    string? Note = null,
    Guid? LinkedBookId = null,
    string? LinkedBookTitle = null,
    string? SourceRecordId = null,
    string? SourceModuleKey = null,
    string? SourceLabel = null,
    string? ExamType = null,
    string? TargetUnit = null,
    int? TargetValue = null,
    DateOnly? StartDate = null,
    DateOnly? EndDate = null,
    Guid? ReplaceActivityId = null,
    string? Category = null,
    Guid? Id = null);

internal sealed class CreateRecurringPlanEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        CreateRecurringPlanRequest request,
        ICommandHandler<CreateRecurringPlanCommand, RecurringPlanChangeDto> handler,
        ICurrentUser currentUser,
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
