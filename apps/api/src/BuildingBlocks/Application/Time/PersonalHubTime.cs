namespace PersonalHub.BuildingBlocks.Application.Time;

/// <summary>
/// Calendar rules for PersonalHub. Instants stay UTC in storage; calendar views use
/// the user's persisted IANA timezone, falling back to <see cref="DefaultTimeZoneId"/>.
/// </summary>
public static class PersonalHubTime
{
    /// <summary>IANA time zone used when the user has none stored.</summary>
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

    public static DateTime LocalStartOfDayUtc(DateTime localDate, string timeZoneId = DefaultTimeZoneId)
    {
        var localStart = DateTime.SpecifyKind(localDate.Date, DateTimeKind.Unspecified);
        return TimeZoneInfo.ConvertTimeToUtc(localStart, GetTimeZone(timeZoneId));
    }

    public static TimeZoneInfo GetTimeZone(string timeZoneId) =>
        TimeZoneInfo.FindSystemTimeZoneById(string.IsNullOrWhiteSpace(timeZoneId) ? DefaultTimeZoneId : timeZoneId);
}
