using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Application.Contracts;

// "Bu ve sonraki günler" değişikliğinin sonucu: geçerli kural (bittiyse null) ve değişiklik günü.
internal sealed record RecurringPlanChangeDto(RecurringPlanDto? Plan, DailyTimelineDayDto? Day);
