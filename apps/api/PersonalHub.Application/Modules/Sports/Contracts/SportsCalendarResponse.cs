namespace PersonalHub.Application.Modules.Sports.Contracts;

public record SportsCalendarResponse(
    int Year,
    int Month,
    int TotalMonthMinutes,
    int TotalMonthSessions,
    double TotalMonthDistanceKm,
    int TotalMonthCalories,
    List<SportsCalendarDayDto> Days
);
