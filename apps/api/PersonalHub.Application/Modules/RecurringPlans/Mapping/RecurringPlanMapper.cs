using System.Text.Json;
using PersonalHub.Application.Modules.DailyTimeline.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Contracts;
using PersonalHub.Domain.RecurringPlans;

namespace PersonalHub.Application.Modules.RecurringPlans.Mapping;

internal static class RecurringPlanMapper
{
    public static RecurringPlanDto ToDto(RecurringPlan plan) => new(
        plan.Id,
        plan.Title,
        JsonNamingPolicy.CamelCase.ConvertName(plan.Type.ToString()),
        PlanContentMapper.FormatTime(plan.Start),
        PlanContentMapper.FormatTime(plan.End),
        plan.Note ?? string.Empty,
        plan.LinkedBookId,
        plan.LinkedBookTitle,
        plan.SourceRecordId,
        plan.SourceModuleKey,
        plan.SourceLabel,
        plan.ExamType,
        PlanContentMapper.FormatTargetUnit(plan.TargetUnit),
        plan.TargetValue,
        plan.Weekdays,
        plan.Category,
        plan.StartDate,
        plan.EndDate,
        plan.CreatedAt,
        plan.UpdatedAt);
}
