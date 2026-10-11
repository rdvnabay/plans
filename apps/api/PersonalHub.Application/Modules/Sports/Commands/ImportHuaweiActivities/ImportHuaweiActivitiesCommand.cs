using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Modules.Sports.Commands.ImportHuaweiActivities;

public sealed record ImportHuaweiActivitiesCommand(string UserId, HuaweiSportImportRequest Request);
