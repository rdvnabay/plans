namespace PersonalHub.Modules.Sports.Application.Contracts;

public record SportsCalendarResponse(
    int Year,
    int Month,
    int TotalMonthMinutes,
    int TotalMonthSessions,
    double TotalMonthDistanceKm,
    int TotalMonthCalories,
    List<SportsCalendarDayDto> Days
);
