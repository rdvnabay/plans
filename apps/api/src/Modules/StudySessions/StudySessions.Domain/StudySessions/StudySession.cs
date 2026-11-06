using PersonalHub.BuildingBlocks.Domain;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;

namespace PersonalHub.Domain.StudySessions;

public sealed class StudySession : AggregateRoot<StudySessionId>
{
    private StudySession()
    {
    }

    private StudySession(StudySessionId id) : base(id)
    {
    }

    public string UserId { get; private set; } = string.Empty;
    public ModuleType ModuleType { get; private set; }
    public string SubjectId { get; private set; } = string.Empty;
    public string SubjectName { get; private set; } = string.Empty;
    public int DurationMinutes { get; private set; }
    public int? CorrectCount { get; private set; }
    public int? IncorrectCount { get; private set; }
    public int? EmptyCount { get; private set; }
    public int? TotalCount { get; private set; }
    public int? StartPage { get; private set; }
    public int? EndPage { get; private set; }
    public int? ReadingCycleNumber { get; private set; }
    public string? Notes { get; private set; }

    /// <summary>
    /// Bu günlük kaydının yansıttığı alan kaydı (ör. spor seansının kimliği); alan kaydı güncellenince ya da
    /// silinince günlük kaydı bununla bulunur. Kendi başına girilen kayıtlarda (sınav, dil…) boştur.
    /// </summary>
    public Guid? SourceRecordId { get; private set; }

    /// <summary>Bu kaydın karşıladığı günlük plan bloğu (mobil "Tamamla" ya da eşleşme önerisiyle); yoksa plansız kayıttır.</summary>
    public Guid? PlanBlockId { get; private set; }

    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public static StudySession Create(
        StudySessionId id,
        string userId,
        ModuleType moduleType,
        string subjectId,
        string subjectName,
        int durationMinutes,
        DateTime createdAt,
        int? correctCount = null,
        int? incorrectCount = null,
        int? emptyCount = null,
        int? totalCount = null,
        int? startPage = null,
        int? endPage = null,
        int? readingCycleNumber = null,
        string? notes = null,
        Guid? sourceRecordId = null,
        Guid? planBlockId = null,
        DateTime? updatedAt = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentException.ThrowIfNullOrWhiteSpace(subjectId);
        ArgumentException.ThrowIfNullOrWhiteSpace(subjectName);
        if (id.Value == Guid.Empty)
            throw new ArgumentException("Study session ID is required.", nameof(id));

        return new StudySession(id)
        {
            UserId = userId,
            ModuleType = moduleType,
            SubjectId = subjectId,
            SubjectName = subjectName,
            DurationMinutes = durationMinutes,
            CorrectCount = correctCount,
            IncorrectCount = incorrectCount,
            EmptyCount = emptyCount,
            TotalCount = totalCount,
            StartPage = startPage,
            EndPage = endPage,
            ReadingCycleNumber = readingCycleNumber,
            Notes = notes,
            SourceRecordId = sourceRecordId,
            PlanBlockId = planBlockId,
            CreatedAt = createdAt,
            UpdatedAt = updatedAt ?? createdAt
        };
    }

    public void LinkPlanBlockIfMissing(Guid? planBlockId)
    {
        if (!PlanBlockId.HasValue && planBlockId.HasValue)
            PlanBlockId = planBlockId;
    }

    public void UpdateExamResults(
        int durationMinutes,
        int correctCount,
        int incorrectCount,
        int emptyCount,
        string? notes,
        DateTime updatedAt)
    {
        if (ModuleType != ModuleType.Exam)
            throw new InvalidOperationException("Only exam study sessions can update question results.");
        if (durationMinutes < 0)
            throw new ArgumentOutOfRangeException(nameof(durationMinutes));
        if (correctCount < 0 || incorrectCount < 0 || emptyCount < 0)
            throw new ArgumentOutOfRangeException(nameof(correctCount), "Question counts cannot be negative.");

        DurationMinutes = durationMinutes;
        CorrectCount = correctCount;
        IncorrectCount = incorrectCount;
        EmptyCount = emptyCount;
        TotalCount = correctCount + incorrectCount + emptyCount;
        Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim();
        UpdatedAt = updatedAt;
    }

    /// <summary>
    /// Günlük kaydın zamanını, süresini ve düzenlenebilir içerik alanlarını değiştirir. Spor yansıması spor
    /// seansından eşitlendiği için burada değiştirilemez. Kitap kaydı kitap ve gün başına tek olduğundan sayfa
    /// aralığı gün içinde düzenlenir; gün, kullanıcının saat dilimindeki takvim günüdür.
    /// </summary>
    public void AdjustEntry(
        DateTime? occurredAt,
        int? durationMinutes,
        string? subjectName,
        int? startPage,
        int? endPage,
        string? notes,
        TimeZoneInfo userTimeZone,
        DateTime updatedAt)
    {
        ArgumentNullException.ThrowIfNull(userTimeZone);
        if (ModuleType == ModuleType.Sports)
            throw new DomainRuleViolationException("Sports activity entries are edited through their sport session.");
        if (durationMinutes is < 0)
            throw new ArgumentOutOfRangeException(nameof(durationMinutes));
        if (durationMinutes == 0 && ModuleType != ModuleType.Exam)
            throw new DomainRuleViolationException("Only exam sessions can have zero duration.");
        if (ModuleType == ModuleType.Library && durationMinutes.HasValue)
            throw new DomainRuleViolationException("Library sessions track pages, not duration.");
        if (ModuleType == ModuleType.Exam && (subjectName is not null || startPage.HasValue || endPage.HasValue || notes is not null))
            throw new DomainRuleViolationException("Exam details are edited through the exam session endpoint.");
        if (ModuleType == ModuleType.Library && occurredAt.HasValue
            && LocalDay(occurredAt.Value, userTimeZone) != LocalDay(CreatedAt, userTimeZone))
            throw new DomainRuleViolationException("A library session can only be moved within its own day.");
        if ((startPage.HasValue || endPage.HasValue) && ModuleType != ModuleType.Library)
            throw new DomainRuleViolationException("Page ranges can only be changed for library sessions.");
        if (startPage.HasValue && startPage.Value < 0 || endPage.HasValue && endPage.Value < 0)
            throw new ArgumentOutOfRangeException(nameof(startPage), "Page numbers cannot be negative.");
        var updatedStartPage = startPage ?? StartPage;
        var updatedEndPage = endPage ?? EndPage;
        if (updatedStartPage.HasValue && updatedEndPage.HasValue && updatedEndPage.Value < updatedStartPage.Value)
            throw new DomainRuleViolationException("The end page cannot be less than the start page.");

        if (occurredAt.HasValue) CreatedAt = occurredAt.Value;
        if (durationMinutes.HasValue) DurationMinutes = durationMinutes.Value;
        if (subjectName is not null) SubjectName = subjectName.Trim();
        if (startPage.HasValue) StartPage = startPage.Value;
        if (endPage.HasValue) EndPage = endPage.Value;
        if (notes is not null) Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim();
        UpdatedAt = updatedAt;
    }

    // Anlar UTC saklanır; veritabanından türü belirtilmemiş gelen değer de UTC sayılır.
    private static DateTime LocalDay(DateTime utcInstant, TimeZoneInfo timeZone) =>
        TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(utcInstant, DateTimeKind.Utc), timeZone).Date;

    /// <summary>Spor seansının günlükteki yansıması; zaman antrenman tarihidir (kaydın girildiği an değil).</summary>
    public static StudySession ForSport(
        StudySessionId id,
        string userId,
        Guid sportSessionId,
        string branch,
        int durationMinutes,
        string? notes,
        DateTime sessionDate,
        DateTime now)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        var session = Create(
            id,
            userId,
            ModuleType.Sports,
            branch,
            $"{branch.Trim()} Seansı",
            durationMinutes,
            sessionDate,
            notes: notes,
            sourceRecordId: sportSessionId,
            updatedAt: now);
        session.MirrorSport(sportSessionId, branch, durationMinutes, notes, sessionDate, now);
        return session;
    }

    /// <summary>Spor seansı değişince günlükteki yansımasını eşitler (branş, süre, not, antrenman zamanı).</summary>
    public void MirrorSport(Guid sportSessionId, string branch, int durationMinutes, string? notes, DateTime sessionDate, DateTime updatedAt)
    {
        if (ModuleType != ModuleType.Sports)
            throw new InvalidOperationException("Only sports activity entries can mirror a sport session.");
        if (sportSessionId == Guid.Empty) throw new ArgumentException("Sport session ID is required.", nameof(sportSessionId));
        ArgumentException.ThrowIfNullOrWhiteSpace(branch);
        if (durationMinutes < 0) throw new ArgumentOutOfRangeException(nameof(durationMinutes));

        SourceRecordId = sportSessionId;
        SubjectId = branch.Trim();
        SubjectName = $"{branch.Trim()} Seansı";
        DurationMinutes = durationMinutes;
        Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim();
        CreatedAt = sessionDate;
        UpdatedAt = updatedAt;
    }

    public void UpdateReadingProgress(int startPage, int endPage, string? notes, DateTime updatedAt)
    {
        if (ModuleType != ModuleType.Library)
            throw new InvalidOperationException("Only library sessions can update reading progress.");
        if (startPage < 0 || endPage < startPage)
            throw new ArgumentOutOfRangeException(nameof(endPage), "Reading page range is invalid.");

        DurationMinutes = 0;
        StartPage = startPage;
        EndPage = endPage;
        Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim();
        UpdatedAt = updatedAt;
    }
}
