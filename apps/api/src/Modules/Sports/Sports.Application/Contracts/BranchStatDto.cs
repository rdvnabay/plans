namespace PersonalHub.Modules.Sports.Application.Contracts;

public record BranchStatDto(
    string Branch,
    int TotalMinutes,
    int SessionCount,
    double Percentage
);
