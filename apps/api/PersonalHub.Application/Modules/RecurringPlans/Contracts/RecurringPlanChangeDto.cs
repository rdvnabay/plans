using PersonalHub.Application.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Application.Modules.RecurringPlans.Contracts;

// "Bu ve sonraki günler" değişikliğinin sonucu: geçerli kural (bittiyse null) ve değişiklik günü.
public sealed record RecurringPlanChangeDto(RecurringPlanDto? Plan, DailyTimelineDayDto? Day);
