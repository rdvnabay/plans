using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Api.Identity;
using PersonalHub.Domain.Entities;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/health")]
public sealed class HealthController(PersonalHubDbContext db, ICurrentUser currentUser) : ControllerBase
{
    public sealed record StepInput(DateOnly Date, int Steps);
    public sealed record WeightInput(DateTime MeasuredAt, decimal WeightKg, string? Note);

    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] DateOnly? from, [FromQuery] DateOnly? to, CancellationToken ct)
    {
        var start = from ?? DateOnly.FromDateTime(DateTime.Today.AddDays(-29));
        var end = to ?? DateOnly.FromDateTime(DateTime.Today);
        if (end < start || end.DayNumber - start.DayNumber > 366) return BadRequest("Tarih aralığı en fazla 367 gün olabilir.");
        var steps = await db.DailyStepCounts.AsNoTracking().Where(x => x.UserId == currentUser.Id && x.Date >= start && x.Date <= end).OrderBy(x => x.Date).ToListAsync(ct);
        var weights = await db.WeightMeasurements.AsNoTracking().Where(x => x.UserId == currentUser.Id).OrderByDescending(x => x.MeasuredAt).Take(100).ToListAsync(ct);
        var settings = await db.HealthSettings.AsNoTracking().FirstOrDefaultAsync(x => x.UserId == currentUser.Id, ct);
        return Ok(new { data = new { steps, weights, stepGoal = settings?.StepGoal ?? 8000 } });
    }

    [HttpPut("settings/step-goal")]
    public async Task<IActionResult> UpdateStepGoal([FromBody] int stepGoal, CancellationToken ct)
    {
        if (stepGoal is < 500 or > 100000) return BadRequest("Adım hedefi 500 ile 100000 arasında olmalıdır.");
        var settings = await db.HealthSettings.FirstOrDefaultAsync(x => x.UserId == currentUser.Id, ct);
        if (settings is null) db.HealthSettings.Add(HealthSettings.Create(currentUser.Id, stepGoal));
        else settings.UpdateStepGoal(stepGoal);
        await db.SaveChangesAsync(ct);
        return Ok(new { data = new { stepGoal } });
    }

    [HttpPut("steps")]
    public async Task<IActionResult> UpsertSteps(StepInput input, CancellationToken ct)
    {
        if (input.Steps is < 0 or > 200000) return BadRequest("Adım sayısı 0 ile 200000 arasında olmalıdır.");
        var entry = await db.DailyStepCounts.FirstOrDefaultAsync(x => x.UserId == currentUser.Id && x.Date == input.Date, ct);
        if (entry is null) db.DailyStepCounts.Add(DailyStepCount.Record(currentUser.Id, input.Date, input.Steps));
        else entry.Update(input.Steps);
        await db.SaveChangesAsync(ct);
        return Ok(new { data = new { input.Date, input.Steps } });
    }

    [HttpPost("weights")]
    public async Task<IActionResult> AddWeight(WeightInput input, CancellationToken ct)
    {
        if (input.WeightKg is < 20 or > 500) return BadRequest("Kilo 20 ile 500 kg arasında olmalıdır.");
        var weight = WeightMeasurement.Record(currentUser.Id, input.MeasuredAt, input.WeightKg, input.Note);
        db.WeightMeasurements.Add(weight);
        await db.SaveChangesAsync(ct);
        return Ok(new { data = new { weight.Id, weight.MeasuredAt, weight.WeightKg, weight.Note } });
    }

    [HttpDelete("weights/{id:guid}")]
    public async Task<IActionResult> DeleteWeight(Guid id, CancellationToken ct)
    {
        var entry = await db.WeightMeasurements.FirstOrDefaultAsync(x => x.Id == id && x.UserId == currentUser.Id, ct);
        if (entry is null) return NotFound();
        db.WeightMeasurements.Remove(entry);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}
