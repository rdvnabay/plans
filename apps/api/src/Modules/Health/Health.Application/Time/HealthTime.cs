namespace PersonalHub.Modules.Health.Application.Time;

/// <summary>Calendar rules for health views, with UTC storage and Istanbul fallback.</summary>
internal static class HealthTime
{
    private const string DefaultTimeZoneId = "Europe/Istanbul";

    public static DateTime LocalNow(TimeProvider timeProvider, string timeZoneId) =>
        TimeZoneInfo.ConvertTime(timeProvider.GetUtcNow(), GetTimeZone(timeZoneId)).DateTime;

    private static TimeZoneInfo GetTimeZone(string timeZoneId) =>
        TimeZoneInfo.FindSystemTimeZoneById(string.IsNullOrWhiteSpace(timeZoneId) ? DefaultTimeZoneId : timeZoneId);
}
