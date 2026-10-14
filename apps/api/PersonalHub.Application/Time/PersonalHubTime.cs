namespace PersonalHub.Application.Time;

/// <summary>
/// Calendar rules for PersonalHub. Instants stay UTC in storage; calendar views use
/// the user's persisted IANA timezone, falling back to Europe/Istanbul.
/// </summary>
public static class PersonalHubTime
{
    public static DateTime LocalNow(TimeProvider timeProvider, string timeZoneId = "Europe/Istanbul") =>
        TimeZoneInfo.ConvertTime(timeProvider.GetUtcNow(), GetTimeZone(timeZoneId)).DateTime;

    public static DateTime LocalDate(DateTime instant, string timeZoneId = "Europe/Istanbul")
    {
        var utcInstant = instant.Kind switch
        {
            DateTimeKind.Utc => instant,
            DateTimeKind.Local => instant.ToUniversalTime(),
            _ => DateTime.SpecifyKind(instant, DateTimeKind.Utc)
        };

        return TimeZoneInfo.ConvertTimeFromUtc(utcInstant, GetTimeZone(timeZoneId)).Date;
    }

    public static DateTime LocalStartOfDayUtc(DateTime localDate, string timeZoneId = "Europe/Istanbul")
    {
        var localStart = DateTime.SpecifyKind(localDate.Date, DateTimeKind.Unspecified);
        return TimeZoneInfo.ConvertTimeToUtc(localStart, GetTimeZone(timeZoneId));
    }

    private static TimeZoneInfo GetTimeZone(string timeZoneId) =>
        TimeZoneInfo.FindSystemTimeZoneById(string.IsNullOrWhiteSpace(timeZoneId) ? "Europe/Istanbul" : timeZoneId);
}
