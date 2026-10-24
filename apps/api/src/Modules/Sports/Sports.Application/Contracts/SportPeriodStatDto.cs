namespace PersonalHub.Modules.Sports.Application.Contracts;

public record SportPeriodStatDto(
    string PeriodLabel,
    string DateRangeLabel,
    int TotalMinutes,
    int SessionCount,
    double TotalDistanceKm,
    int TotalCalories,
    List<SportSessionDto> Sessions
);
