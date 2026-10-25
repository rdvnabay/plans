namespace PersonalHub.Modules.Sports.Application.Queries.GetSportsCalendar;

public sealed record GetSportsCalendarQuery(string UserId, int? Year, int? Month);
