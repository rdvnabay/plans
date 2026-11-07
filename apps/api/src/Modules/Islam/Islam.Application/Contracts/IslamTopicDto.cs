namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed record IslamTopicDto(
    Guid Id,
    Guid CategoryId,
    string Title,
    string Description,
    int Order);
