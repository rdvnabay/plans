namespace PersonalHub.Application.Modules.Sports.Queries.GetSportsCalendar;

public sealed record GetSportsCalendarQuery(string UserId, int? Year, int? Month);
