namespace PersonalHub.Modules.Islam.Application.Time;

internal static class IslamTime
{
    public const string DefaultTimeZoneId = "Europe/Istanbul";

    public static DateTime LocalNow(TimeProvider timeProvider, string timeZoneId = DefaultTimeZoneId) =>
        TimeZoneInfo.ConvertTime(timeProvider.GetUtcNow(), GetTimeZone(timeZoneId)).DateTime;

    public static DateTime LocalDate(DateTime instant, string timeZoneId = DefaultTimeZoneId)
    {
        var utcInstant = instant.Kind switch
        {
            DateTimeKind.Utc => instant,
            DateTimeKind.Local => instant.ToUniversalTime(),
            _ => DateTime.SpecifyKind(instant, DateTimeKind.Utc)
        };

        return TimeZoneInfo.ConvertTimeFromUtc(utcInstant, GetTimeZone(timeZoneId)).Date;
    }

    private static TimeZoneInfo GetTimeZone(string timeZoneId) =>
        TimeZoneInfo.FindSystemTimeZoneById(string.IsNullOrWhiteSpace(timeZoneId) ? DefaultTimeZoneId : timeZoneId);
}
