using PersonalHub.Modules.RecurringPlans.Application.Commands.UpdateRecurringPlanFrom;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Inputs;

namespace PersonalHub.Modules.RecurringPlans.Api.Endpoints;

internal sealed record UpdateRecurringPlanRequest(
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
    string? Category = null,
    Guid? NewPlanId = null,
    DateOnly? EndDate = null,
    Guid? SingleActivityId = null);

internal sealed class UpdateRecurringPlanEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        DateOnly? from,
        UpdateRecurringPlanRequest request,
        ICommandHandler<UpdateRecurringPlanFromCommand, RecurringPlanChangeDto> handler,
        ICurrentUser currentUser,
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
