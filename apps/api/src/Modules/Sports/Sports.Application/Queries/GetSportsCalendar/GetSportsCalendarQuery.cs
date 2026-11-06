using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Queries.GetSportsCalendar;

public sealed record GetSportsCalendarQuery(string UserId, int? Year, int? Month) : IQuery<SportsCalendarResponse>;
