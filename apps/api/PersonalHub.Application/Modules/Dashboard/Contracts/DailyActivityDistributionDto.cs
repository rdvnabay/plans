namespace PersonalHub.Application.Modules.Dashboard.Contracts;

public record DailyActivityDistributionDto(
    string Date,
    string DayLabel,
    int TotalMinutes,
    int SessionCount
);
