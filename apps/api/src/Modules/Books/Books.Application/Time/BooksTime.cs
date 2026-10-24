namespace PersonalHub.Modules.Books.Application.Time;

internal static class BooksTime
{
    public static DateTime LocalDate(DateTime instant, string timeZoneId)
    {
        var utcInstant = instant.Kind switch
        {
            DateTimeKind.Utc => instant,
            DateTimeKind.Local => instant.ToUniversalTime(),
            _ => DateTime.SpecifyKind(instant, DateTimeKind.Utc)
        };

        var zone = TimeZoneInfo.FindSystemTimeZoneById(string.IsNullOrWhiteSpace(timeZoneId) ? "Europe/Istanbul" : timeZoneId);
        return TimeZoneInfo.ConvertTimeFromUtc(utcInstant, zone).Date;
    }
}
