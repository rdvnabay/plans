namespace PersonalHub.Modules.Exams.Application.Time;

internal static class ExamsTime
{
    public const string DefaultTimeZoneId = "Europe/Istanbul";

    public static DateTime LocalNow(TimeProvider provider, string zoneId) =>
        TimeZoneInfo.ConvertTime(provider.GetUtcNow(), GetTimeZone(zoneId)).DateTime;

    public static DateTime LocalDate(DateTime instant, string zoneId)
    {
        var utcInstant = instant.Kind switch
        {
            DateTimeKind.Utc => instant,
            DateTimeKind.Local => instant.ToUniversalTime(),
            _ => DateTime.SpecifyKind(instant, DateTimeKind.Utc)
        };

        return TimeZoneInfo.ConvertTimeFromUtc(utcInstant, GetTimeZone(zoneId)).Date;
    }

    public static DateTime LocalStartOfDayUtc(DateTime date, string zoneId) =>
        TimeZoneInfo.ConvertTimeToUtc(DateTime.SpecifyKind(date.Date, DateTimeKind.Unspecified), GetTimeZone(zoneId));

    private static TimeZoneInfo GetTimeZone(string id) =>
        TimeZoneInfo.FindSystemTimeZoneById(string.IsNullOrWhiteSpace(id) ? DefaultTimeZoneId : id);
}
