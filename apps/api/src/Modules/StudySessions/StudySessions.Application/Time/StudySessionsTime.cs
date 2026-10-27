namespace PersonalHub.Modules.StudySessions.Application.Time;

internal static class StudySessionsTime
{
    public const string DefaultTimeZoneId = "Europe/Istanbul";

    public static DateTime LocalStartOfDayUtc(DateTime localDate, string timeZoneId) =>
        TimeZoneInfo.ConvertTimeToUtc(
            DateTime.SpecifyKind(localDate.Date, DateTimeKind.Unspecified),
            GetTimeZone(timeZoneId));

    public static TimeZoneInfo GetTimeZone(string timeZoneId) =>
        TimeZoneInfo.FindSystemTimeZoneById(string.IsNullOrWhiteSpace(timeZoneId) ? DefaultTimeZoneId : timeZoneId);
}
