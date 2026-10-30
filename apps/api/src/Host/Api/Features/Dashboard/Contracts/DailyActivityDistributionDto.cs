namespace PersonalHub.Api.Features.Dashboard.Contracts;

public record DailyActivityDistributionDto(
    string Date,
    string DayLabel,
    int TotalMinutes,
    int SessionCount
);
