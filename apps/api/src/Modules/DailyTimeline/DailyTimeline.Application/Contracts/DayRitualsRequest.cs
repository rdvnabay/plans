namespace PersonalHub.Modules.DailyTimeline.Application.Contracts;

/// <summary>Güne başla / Günü kapat: gerçek uyanış ve yatış anı (UTC), ruh hali 1–5 ve gün sonu notu.</summary>
public sealed record DayRitualsRequest(DateTime? StartedAt, DateTime? ClosedAt, int? Mood, string? Note);
