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

    private static TimeZoneInfo GetTimeZone(string timeZoneId) =>
        TimeZoneInfo.FindSystemTimeZoneById(string.IsNullOrWhiteSpace(timeZoneId) ? "Europe/Istanbul" : timeZoneId);
}
