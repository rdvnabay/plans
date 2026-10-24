namespace PersonalHub.Modules.Sports.Application.Queries.GetSportsCalendar;

internal sealed record GetSportsCalendarQuery(string UserId, int? Year, int? Month);
