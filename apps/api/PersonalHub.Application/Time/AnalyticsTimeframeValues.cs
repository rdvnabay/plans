namespace PersonalHub.Application.Time;

/// <summary>The <c>timeframe</c> query values of the analytics endpoints and their <see cref="AnalyticsTimeframe"/>.</summary>
public static class AnalyticsTimeframeValues
{
    public const string Daily = "daily";
    public const string Weekly = "weekly";
    public const string Monthly = "monthly";
    public const string Yearly = "yearly";

    /// <summary>Case-insensitive; each caller decides the fallback for an unknown value.</summary>
    public static bool TryParse(string? value, out AnalyticsTimeframe timeframe)
    {
        AnalyticsTimeframe? parsed = value?.ToLowerInvariant() switch
        {
            Daily => AnalyticsTimeframe.Daily,
            Weekly => AnalyticsTimeframe.Weekly,
            Monthly => AnalyticsTimeframe.Monthly,
            Yearly => AnalyticsTimeframe.Yearly,
            _ => null,
        };
        timeframe = parsed.GetValueOrDefault();
        return parsed.HasValue;
    }

    public static string ToValue(this AnalyticsTimeframe timeframe) => timeframe switch
    {
        AnalyticsTimeframe.Daily => Daily,
        AnalyticsTimeframe.Weekly => Weekly,
        AnalyticsTimeframe.Monthly => Monthly,
        AnalyticsTimeframe.Yearly => Yearly,
        _ => throw new ArgumentOutOfRangeException(nameof(timeframe), timeframe, null),
    };
}
