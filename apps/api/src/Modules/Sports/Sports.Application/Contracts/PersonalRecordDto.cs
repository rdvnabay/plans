namespace PersonalHub.Modules.Sports.Application.Contracts;

public record PersonalRecordDto(
    Guid Id,
    string Branch,
    string Title,
    double Value,
    string Unit,
    DateTime AchievedAt
);
