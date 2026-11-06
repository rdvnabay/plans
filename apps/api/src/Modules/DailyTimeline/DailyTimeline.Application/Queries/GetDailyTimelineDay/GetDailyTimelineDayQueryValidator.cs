using FluentValidation;

namespace PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;

public sealed class GetDailyTimelineDayQueryValidator : AbstractValidator<GetDailyTimelineDayQuery>
{
    public GetDailyTimelineDayQueryValidator()
    {
        RuleFor(query => query.UserId).NotEmpty();
    }
}
