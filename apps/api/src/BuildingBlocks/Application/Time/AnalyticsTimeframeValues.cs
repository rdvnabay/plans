namespace PersonalHub.BuildingBlocks.Application.Time;

/// <summary>The canonical <c>timeframe</c> values the analytics responses return for <see cref="AnalyticsTimeframe"/>.</summary>
public static class AnalyticsTimeframeValues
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
