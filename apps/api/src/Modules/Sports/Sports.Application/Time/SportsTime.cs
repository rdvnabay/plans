namespace PersonalHub.Modules.Sports.Application.Time;

/// <summary>Calendar rules for sports views, with UTC storage and Istanbul fallback.</summary>
internal static class SportsTime
{
    private const string DefaultTimeZoneId = "Europe/Istanbul";

    public static DateTime LocalNow(TimeProvider timeProvider, string timeZoneId) =>
        TimeZoneInfo.ConvertTime(timeProvider.GetUtcNow(), GetTimeZone(timeZoneId)).DateTime;

    public static DateTime LocalDate(DateTime instant, string timeZoneId)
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
