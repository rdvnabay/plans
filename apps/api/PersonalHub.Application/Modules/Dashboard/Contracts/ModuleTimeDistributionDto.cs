namespace PersonalHub.Application.Modules.Dashboard.Contracts;

public record ModuleTimeDistributionDto(
    string ModuleName,
    string ModuleKey,
    string Color,
    int TotalMinutes,
    int SessionCount,
    double Percentage
);
