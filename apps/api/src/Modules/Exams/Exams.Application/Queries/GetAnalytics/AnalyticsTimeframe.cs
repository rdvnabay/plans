namespace PersonalHub.Modules.Exams.Application.Queries.GetAnalytics;

public enum AnalyticsTimeframe
{
    Daily,
    Weekly,
    Monthly,
    Yearly,
}

internal static class AnalyticsTimeframeValues
{
    public const string Daily = "daily";
    public const string Weekly = "weekly";
    public const string Monthly = "monthly";
    public const string Yearly = "yearly";

    public static string ToValue(this AnalyticsTimeframe timeframe) => timeframe switch
    {
        AnalyticsTimeframe.Daily => Daily,
        AnalyticsTimeframe.Weekly => Weekly,
        AnalyticsTimeframe.Monthly => Monthly,
        AnalyticsTimeframe.Yearly => Yearly,
        _ => throw new ArgumentOutOfRangeException(nameof(timeframe), timeframe, null),
    };
}
