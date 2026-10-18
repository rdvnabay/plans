namespace PersonalHub.Application.Modules.Sports.Contracts;

public record DailyActivityDto(
    string Date, // YYYY-MM-DD
    int TotalMinutes,
    int SessionCount
);
