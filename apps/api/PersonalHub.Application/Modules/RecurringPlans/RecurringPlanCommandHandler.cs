using PersonalHub.Application.Modules.DailyTimeline;
using PersonalHub.Application.Modules.DailyTimeline.Queries;
using PersonalHub.Application.Time;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.RecurringPlans;

/// <summary>
/// Tekrarlayan planlar. Değişiklikler "bu ve sonraki günler" mantığıyla uygulanır: kural değişiklik gününden önce
/// başladıysa eski kural bir gün önce kapanır ve yeni bir kural açılır; böylece geçmiş günler eski haliyle kalır.
/// </summary>
public sealed class RecurringPlanCommandHandler(
    IRecurringPlanRepository recurringPlans,
    IDailyTimelineRepository days,
    TimeProvider timeProvider)
{
    public async Task<IReadOnlyList<RecurringPlanDto>> ListAsync(string userId, CancellationToken cancellationToken = default) =>
        (await recurringPlans.ListAsync(userId, cancellationToken)).Select(ToDto).ToList();

    public async Task<RecurringPlanDto> GetAsync(string userId, Guid id, CancellationToken cancellationToken = default) =>
        ToDto(await recurringPlans.GetAsync(userId, id, cancellationToken) ?? throw new KeyNotFoundException("Tekrarlayan plan bulunamadı."));

    public async Task<RecurringPlanChangeDto> CreateAsync(
        string userId,
        CreateRecurringPlanRequest request,
        CancellationToken cancellationToken = default)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var startDate = request.StartDate ?? Today();
        if (request.Id is { } clientId && clientId != Guid.Empty)
        {
            // Aynı kimlikle tekrar gönderim (ör. bağlantı koptu, yanıt gelmedi): kural zaten var, yeniden açılmaz.
            if (await recurringPlans.GetAsync(userId, clientId, cancellationToken) is { } existing)
                return await ResultAsync(userId, existing, existing.StartDate, cancellationToken);
            if (await recurringPlans.ExistsAsync(clientId, cancellationToken))
                throw new ArgumentException("Bu plan kimliği kullanılamaz.", nameof(request));
        }

        var content = PlanContentMapper.ToContent(request);
        var rule = RecurringPlan.Create(userId, content, request.Weekdays, startDate, request.EndDate, now, request.Id);
        await recurringPlans.AddAsync(rule, cancellationToken);

        if (request.ReplaceActivityId is not { } activityId)
        {
            await recurringPlans.SaveChangesAsync(cancellationToken);
            return await ResultAsync(userId, rule, startDate, cancellationToken);
        }

        var day = await days.GetAsync(userId, startDate, cancellationToken);
        var single = day?.Activities.FirstOrDefault(activity => activity.Id == activityId)
            ?? throw new KeyNotFoundException("Dönüştürülecek plan bulunamadı.");
        if (!rule.AppliesOn(startDate))
        {
            // Başlangıç günü tekrara dahil değilse o günün planı tekil olarak (yeni içerikle) kalır.
            single.Update(content, single.Status, single.PagesRead);
        }
        else if (single.Status == DailyTimelineActivityStatus.Completed)
        {
            single.LinkToRecurringPlan(rule.Id, content);
            day!.MarkRecurringHandled([rule.Id]);
        }
        else
        {
            // Tamamlanmamış tekil plan kaldırılır; yerini kuralın o günkü örneği alır.
            day!.RemoveActivity(single.Id, now);
        }

        await days.SaveAsync(day!, isNew: false, cancellationToken);
        return await ResultAsync(userId, rule, startDate, cancellationToken);
    }

    public async Task<RecurringPlanChangeDto> UpdateFromAsync(
        string userId,
        Guid id,
        DateOnly? from,
        UpdateRecurringPlanRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.NewPlanId is { } newId && newId != Guid.Empty)
        {
            // Bölme daha önce uygulandıysa (tekrar gönderim) aynı sonucu döndür.
            if (await recurringPlans.GetAsync(userId, newId, cancellationToken) is { } applied)
                return await ResultAsync(userId, applied, applied.StartDate, cancellationToken);
            if (await recurringPlans.ExistsAsync(newId, cancellationToken))
                throw new ArgumentException("Bu plan kimliği kullanılamaz.", nameof(request));
        }

        var rule = await GetRuleAsync(userId, id, cancellationToken);
        var date = ResolveFrom(rule, from);
        if (request.Weekdays.Count > 0 && request.EndDate < date)
            throw new ArgumentException("Bitiş tarihi değişiklik gününden önce olamaz.", nameof(request));
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var content = PlanContentMapper.ToContent(request);
        var day = await days.GetAsync(userId, date, cancellationToken);
        var materialized = day?.Activities.FirstOrDefault(activity => activity.RecurringPlanId == rule.Id);
        var wasPending = materialized is null && rule.AppliesOn(date) && day?.IsRecurringHandled(rule.Id) != true;
        var startsOnDate = date <= rule.StartDate;

        RecurringPlan? next;
        if (request.Weekdays.Count == 0)
        {
            EndBefore(rule, date, now);
            next = null;
        }
        else if (startsOnDate)
        {
            rule.Update(content, request.Weekdays, now);
            rule.SetEndDate(request.EndDate, now);
            next = rule;
        }
        else
        {
            rule.SetEndDate(date.AddDays(-1), now);
            next = RecurringPlan.Create(userId, content, request.Weekdays, date, request.EndDate, now, request.NewPlanId);
            await recurringPlans.AddAsync(next, cancellationToken);
        }

        var dayChanged = false;
        var dayIsNew = false;
        if (next is null)
        {
            // Tekrar bitti: değişiklik gününün planı tekil plan olarak korunur.
            if (materialized is not null)
            {
                materialized.LinkToRecurringPlan(null, content);
                dayChanged = true;
            }
            else if (wasPending)
            {
                dayIsNew = day is null;
                day ??= DailyTimelineDay.CreateEmpty(userId, date, now);
                day.AddActivity(DailyTimelineActivity.Create(SingleActivityId(request), content), now);
                dayChanged = true;
            }
        }
        else if (materialized is not null)
        {
            // Sanal örnek yeni kuraldan kendiliğinden gelir; yalnızca kalıcılaşmış örnek yeni içerikle yazılır.
            if (next.AppliesOn(date))
            {
                materialized.LinkToRecurringPlan(next.Id, content);
                day!.MarkRecurringHandled([next.Id]);
            }
            else
            {
                KeepCompletedOrRemove(day!, materialized, now);
            }
            dayChanged = true;
        }

        await SaveAsync(day, dayChanged, dayIsNew, cancellationToken);
        return await ResultAsync(userId, next, date, cancellationToken);
    }

    /// <summary>Tekrarı <paramref name="from"/> gününden itibaren siler; önceki günlerdeki kayıtlar korunur.</summary>
    public async Task<RecurringPlanChangeDto> DeleteFromAsync(
        string userId,
        Guid id,
        DateOnly? from,
        CancellationToken cancellationToken = default)
    {
        var rule = await GetRuleAsync(userId, id, cancellationToken);
        var date = ResolveFrom(rule, from);
        var now = timeProvider.GetUtcNow().UtcDateTime;
        EndBefore(rule, date, now);

        var day = await days.GetAsync(userId, date, cancellationToken);
        var materialized = day?.Activities.FirstOrDefault(activity => activity.RecurringPlanId == rule.Id);
        if (materialized is not null) KeepCompletedOrRemove(day!, materialized, now);

        await SaveAsync(day, materialized is not null, dayIsNew: false, cancellationToken);
        return await ResultAsync(userId, null, date, cancellationToken);
    }

    private async Task<RecurringPlan> GetRuleAsync(string userId, Guid id, CancellationToken cancellationToken) =>
        await recurringPlans.GetAsync(userId, id, cancellationToken) ?? throw new KeyNotFoundException("Tekrarlayan plan bulunamadı.");

    private DateOnly ResolveFrom(RecurringPlan rule, DateOnly? from)
    {
        var date = from ?? Today();
        if (date < rule.StartDate) date = rule.StartDate;
        if (rule.EndDate is { } end && date > end)
            throw new ArgumentException("Tekrarlayan plan bu tarihte sona ermiş.", nameof(from));
        return date;
    }

    private static Guid SingleActivityId(UpdateRecurringPlanRequest request) =>
        request.SingleActivityId is { } id && id != Guid.Empty ? id : Guid.NewGuid();

    /// <summary>
    /// Değişiklik günü artık tekrara dahil değilse kalıcı örnek kaldırılır; tamamlanmışsa geçmiş kaybolmasın diye
    /// tekil plan olarak (eski içeriğiyle) kalır.
    /// </summary>
    private static void KeepCompletedOrRemove(DailyTimelineDay day, DailyTimelineActivity materialized, DateTime now)
    {
        if (materialized.Status == DailyTimelineActivityStatus.Completed) materialized.LinkToRecurringPlan(null, materialized.Content);
        else day.RemoveActivity(materialized.Id, now);
    }

    private void EndBefore(RecurringPlan rule, DateOnly date, DateTime now)
    {
        if (date <= rule.StartDate) recurringPlans.Remove(rule);
        else rule.SetEndDate(date.AddDays(-1), now);
    }

    private async Task SaveAsync(DailyTimelineDay? day, bool dayChanged, bool dayIsNew, CancellationToken cancellationToken)
    {
        // Gün deposu aynı birimdeki kural değişikliklerini de yazar.
        if (day is not null && dayChanged) await days.SaveAsync(day, dayIsNew, cancellationToken);
        else await recurringPlans.SaveChangesAsync(cancellationToken);
    }

    private async Task<RecurringPlanChangeDto> ResultAsync(string userId, RecurringPlan? plan, DateOnly date, CancellationToken cancellationToken)
    {
        var day = await days.GetAsync(userId, date, cancellationToken);
        var rules = await recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);
        return new RecurringPlanChangeDto(plan is null ? null : ToDto(plan), GetDailyTimelineDayQueryHandler.ToDto(date, day, rules));
    }

    private DateOnly Today() => DateOnly.FromDateTime(PersonalHubTime.LocalNow(timeProvider));

    internal static RecurringPlanDto ToDto(RecurringPlan plan) => new(
        plan.Id,
        plan.Title,
        plan.Type.ToString().ToLowerInvariant(),
        PlanContentMapper.FormatTime(plan.Start),
        PlanContentMapper.FormatTime(plan.End),
        plan.Note ?? string.Empty,
        plan.LinkedBookId,
        plan.LinkedBookTitle,
        plan.SourceRecordId,
        plan.SourceModuleKey,
        plan.SourceLabel,
        plan.ExamType,
        PlanContentMapper.FormatTargetUnit(plan.TargetUnit),
        plan.TargetValue,
        plan.Weekdays,
        plan.Category,
        plan.StartDate,
        plan.EndDate,
        plan.CreatedAt,
        plan.UpdatedAt);
}
