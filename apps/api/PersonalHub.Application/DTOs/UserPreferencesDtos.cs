namespace PersonalHub.Application.DTOs;

public sealed record UpdateUserTimeZoneRequest(string TimeZoneId);
public sealed record UserPreferencesResponse(string TimeZoneId);
