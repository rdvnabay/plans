using System.Text.Json.Serialization;
using PersonalHub.Modules.Sports.Application.Commands.PatchSportSession;

namespace PersonalHub.Modules.Sports.Api.Endpoints;

internal sealed class PatchSportSessionRequest
{
    private string? _branch;
    private int? _durationMinutes;
    private double? _distanceKm;
    private int? _caloriesBurned;
    private string? _notes;
    private DateTime? _sessionDate;

    private bool _branchSpecified;
    private bool _durationMinutesSpecified;
    private bool _distanceKmSpecified;
    private bool _caloriesBurnedSpecified;
    private bool _notesSpecified;
    private bool _sessionDateSpecified;

    public string? Branch
    {
        get => _branch;
        init { _branch = value; _branchSpecified = true; }
    }

    [JsonIgnore]
    public bool BranchSpecified => _branchSpecified;

    public int? DurationMinutes
    {
        get => _durationMinutes;
        init { _durationMinutes = value; _durationMinutesSpecified = true; }
    }

    [JsonIgnore]
    public bool DurationMinutesSpecified => _durationMinutesSpecified;

    public double? DistanceKm
    {
        get => _distanceKm;
        init { _distanceKm = value; _distanceKmSpecified = true; }
    }

    [JsonIgnore]
    public bool DistanceKmSpecified => _distanceKmSpecified;

    public int? CaloriesBurned
    {
        get => _caloriesBurned;
        init { _caloriesBurned = value; _caloriesBurnedSpecified = true; }
    }

    [JsonIgnore]
    public bool CaloriesBurnedSpecified => _caloriesBurnedSpecified;

    public string? Notes
    {
        get => _notes;
        init { _notes = value; _notesSpecified = true; }
    }

    [JsonIgnore]
    public bool NotesSpecified => _notesSpecified;

    public DateTime? SessionDate
    {
        get => _sessionDate;
        init { _sessionDate = value; _sessionDateSpecified = true; }
    }

    [JsonIgnore]
    public bool SessionDateSpecified => _sessionDateSpecified;
}

internal sealed class PatchSportSessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPatch("/sessions/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        PatchSportSessionRequest request,
        ICommandHandler<PatchSportSessionCommand, SportSessionDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new PatchSportSessionCommand(
            currentUser.Id,
            id,
            request.Branch,
            request.BranchSpecified,
            request.DurationMinutes,
            request.DurationMinutesSpecified,
            request.DistanceKm,
            request.DistanceKmSpecified,
            request.CaloriesBurned,
            request.CaloriesBurnedSpecified,
            request.Notes,
            request.NotesSpecified,
            request.SessionDate,
            request.SessionDateSpecified);

        var updated = await handler.HandleAsync(command, cancellationToken);

        return Results.Ok(new { data = updated });
    }
}
