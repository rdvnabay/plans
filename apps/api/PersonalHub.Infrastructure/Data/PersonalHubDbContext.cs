using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Infrastructure.Data;

public class PersonalHubDbContext : IdentityDbContext<PersonalHubUser, IdentityRole<Guid>, Guid>
{
    public PersonalHubDbContext(DbContextOptions<PersonalHubDbContext> options)
        : base(options)
    {
    }

    public DbSet<StudySession> StudySessions => Set<StudySession>();
    public DbSet<Goal> Goals => Set<Goal>();
    public DbSet<Book> Books => Set<Book>();
    public DbSet<BookNote> BookNotes => Set<BookNote>();
    public DbSet<ExamSubject> ExamSubjects => Set<ExamSubject>();
    public DbSet<ExamTopic> ExamTopics => Set<ExamTopic>();
    public DbSet<SportSession> SportSessions => Set<SportSession>();
    public DbSet<PersonalRecord> PersonalRecords => Set<PersonalRecord>();
    public DbSet<LanguageProfile> LanguageProfiles => Set<LanguageProfile>();
    public DbSet<VocabularyCard> VocabularyCards => Set<VocabularyCard>();
    public DbSet<IslamCategory> IslamCategories => Set<IslamCategory>();
    public DbSet<IslamTopic> IslamTopics => Set<IslamTopic>();
    public DbSet<IslamStudyNote> IslamStudyNotes => Set<IslamStudyNote>();
    public DbSet<PrayerTrackingDay> PrayerTrackingDays => Set<PrayerTrackingDay>();
    public DbSet<QuranJuzCompletion> QuranJuzCompletions => Set<QuranJuzCompletion>();
    public DbSet<QuranReadingProgressDay> QuranReadingProgressDays => Set<QuranReadingProgressDay>();
    public DbSet<BudgetEntry> BudgetEntries => Set<BudgetEntry>();
    public DbSet<TechPhase> TechPhases => Set<TechPhase>();
    public DbSet<TechTopic> TechTopics => Set<TechTopic>();
    public DbSet<TechResource> TechResources => Set<TechResource>();
    public DbSet<TechTopicProgress> TechTopicProgress => Set<TechTopicProgress>();
    public DbSet<TechResourceProgress> TechResourceProgress => Set<TechResourceProgress>();
    public DbSet<TechPortfolioProject> TechPortfolioProjects => Set<TechPortfolioProject>();
    public DbSet<DailyTimelineDay> DailyTimelineDays => Set<DailyTimelineDay>();
    public DbSet<DailyTimelineActivity> DailyTimelineActivities => Set<DailyTimelineActivity>();
    public DbSet<MockExam> MockExams => Set<MockExam>();
    public DbSet<MockExamResult> MockExamResults => Set<MockExamResult>();
    public DbSet<DailyStepCount> DailyStepCounts => Set<DailyStepCount>();
    public DbSet<WeightMeasurement> WeightMeasurements => Set<WeightMeasurement>();
    public DbSet<HealthSettings> HealthSettings => Set<HealthSettings>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<DailyStepCount>(entity =>
        {
            entity.ToTable("DailyStepCounts"); entity.HasKey(x => x.Id);
            entity.Property(x => x.UserId).HasMaxLength(100).IsRequired();
            entity.Property(x => x.Date).HasColumnType("date");
            entity.HasIndex(x => new { x.UserId, x.Date }).IsUnique();
        });
        modelBuilder.Entity<WeightMeasurement>(entity =>
        {
            entity.ToTable("WeightMeasurements"); entity.HasKey(x => x.Id);
            entity.Property(x => x.UserId).HasMaxLength(100).IsRequired();
            entity.Property(x => x.WeightKg).HasPrecision(5, 2);
            entity.Property(x => x.Note).HasMaxLength(240);
            entity.HasIndex(x => new { x.UserId, x.MeasuredAt });
        });
        modelBuilder.Entity<HealthSettings>(entity =>
        {
            entity.ToTable("HealthSettings"); entity.HasKey(x => x.Id);
            entity.Property(x => x.UserId).HasMaxLength(100).IsRequired();
            entity.Property(x => x.StepGoal).HasDefaultValue(8000);
            entity.HasIndex(x => x.UserId).IsUnique();
        });

        modelBuilder.Entity<PersonalHubUser>(entity =>
        {
            entity.ToTable("Users");
            entity.Property(user => user.TimeZoneId).HasMaxLength(100).HasDefaultValue("Europe/Istanbul");
            entity.Property(user => user.ExamType).HasMaxLength(10).HasDefaultValue("tyt");
            entity.Property(user => user.ExamTargetNet).HasPrecision(6, 2);
            entity.Property(user => user.EnabledModuleKeysJson).HasColumnType("nvarchar(max)");
        });

        // StudySession
        modelBuilder.Entity<StudySession>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.UserId).HasMaxLength(100).IsRequired();
            entity.Property(e => e.SubjectId).HasMaxLength(100);
            entity.Property(e => e.SubjectName).HasMaxLength(200);
            entity.Property(e => e.EmptyCount);
            entity.HasIndex(e => new { e.UserId, e.ModuleType });
            entity.HasIndex(e => new { e.UserId, e.ModuleType, e.CreatedAt });
            entity.HasIndex(e => new { e.UserId, e.CreatedAt });
        });

        // Goal
        modelBuilder.Entity<Goal>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.UserId).HasMaxLength(100).IsRequired();
            entity.Property(e => e.ModuleKey).HasMaxLength(50);
            entity.Property(e => e.Title).HasMaxLength(200);
        });

        // Book & Notes
        modelBuilder.Entity<Book>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.UserId).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Title).HasMaxLength(250).IsRequired();
            entity.Property(e => e.Author).HasMaxLength(150);
            entity.Property(e => e.ReadingCycleNumber).HasDefaultValue(1);
        });

        modelBuilder.Entity<BookNote>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Content).IsRequired();
        });

        // ExamSubject & Topics
        modelBuilder.Entity<ExamSubject>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasMaxLength(100);
            entity.Property(e => e.Name).HasMaxLength(150).IsRequired();
            entity.HasMany(e => e.Topics)
                  .WithOne()
                  .HasForeignKey("ExamSubjectId")
                  .OnDelete(DeleteBehavior.Cascade);
            entity.Navigation(e => e.Topics)
                  .HasField("_topics")
                  .UsePropertyAccessMode(PropertyAccessMode.Field);
        });

        modelBuilder.Entity<ExamTopic>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasMaxLength(100);
            entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
            entity.Property(e => e.OwnerUserId).HasMaxLength(100);
            entity.HasIndex(e => e.OwnerUserId);
            entity.Ignore(e => e.IsPersonal);
        });

        // Sports
        modelBuilder.Entity<SportSession>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.UserId).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Branch).HasMaxLength(100).IsRequired();
        });

        modelBuilder.Entity<PersonalRecord>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.UserId).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Branch).HasMaxLength(100);
            entity.Property(e => e.Title).HasMaxLength(150);
        });

        // Language
        modelBuilder.Entity<LanguageProfile>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.UserId).HasMaxLength(100).IsRequired();
            entity.Property(e => e.LanguageCode).HasMaxLength(10).IsRequired();
        });

        modelBuilder.Entity<VocabularyCard>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.UserId).HasMaxLength(100).IsRequired();
            entity.Property(e => e.LanguageCode).HasMaxLength(10).IsRequired();
            entity.Property(e => e.Word).HasMaxLength(150).IsRequired();
            entity.Property(e => e.Meaning).HasMaxLength(300).IsRequired();
        });

        // Islam
        modelBuilder.Entity<IslamCategory>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasMaxLength(100);
            entity.Property(e => e.Name).HasMaxLength(150).IsRequired();
            entity.HasMany(e => e.Topics)
                  .WithOne()
                  .HasForeignKey(t => t.CategoryId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<IslamTopic>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasMaxLength(100);
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();
        });

        modelBuilder.Entity<IslamStudyNote>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.UserId).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Title).HasMaxLength(200);
        });

        modelBuilder.Entity<PrayerTrackingDay>(entity =>
        {
            entity.ToTable("PrayerTrackingDays");
            entity.HasKey(day => day.Id);
            entity.Property(day => day.UserId).HasMaxLength(100).IsRequired();
            entity.Property(day => day.Date).HasColumnType("date");
            entity.HasIndex(day => new { day.UserId, day.Date }).IsUnique();
        });

        modelBuilder.Entity<QuranJuzCompletion>(entity =>
        {
            entity.ToTable("QuranJuzCompletions");
            entity.HasKey(completion => completion.Id);
            entity.Property(completion => completion.UserId).HasMaxLength(100).IsRequired();
            entity.Property(completion => completion.CompletedOn).HasColumnType("date");
            entity.HasIndex(completion => new { completion.UserId, completion.KhatmNumber, completion.JuzNumber }).IsUnique();
        });

        modelBuilder.Entity<QuranReadingProgressDay>(entity =>
        {
            entity.ToTable("QuranReadingProgressDays");
            entity.HasKey(day => day.Id);
            entity.Property(day => day.UserId).HasMaxLength(100).IsRequired();
            entity.Property(day => day.Date).HasColumnType("date");
            entity.HasIndex(day => new { day.UserId, day.Date }).IsUnique();
        });

        modelBuilder.Entity<BudgetEntry>(entity =>
        {
            entity.ToTable("BudgetEntries");
            entity.HasKey(entry => entry.Id);
            entity.Property(entry => entry.UserId).HasMaxLength(100).IsRequired();
            entity.Property(entry => entry.Amount).HasPrecision(12, 2);
            entity.Property(entry => entry.Category).HasMaxLength(80).IsRequired();
            entity.Property(entry => entry.Description).HasMaxLength(240);
            entity.Property(entry => entry.MemberName).HasMaxLength(100);
            entity.Property(entry => entry.EntryDate).HasColumnType("date");
            entity.HasIndex(entry => new { entry.UserId, entry.Scope, entry.EntryDate });
        });

        // Tech
        modelBuilder.Entity<TechPhase>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasMaxLength(100);
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();
            entity.HasMany(e => e.Topics)
                  .WithOne()
                  .HasForeignKey(t => t.PhaseId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<TechTopic>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasMaxLength(100);
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();
            entity.HasMany(e => e.Resources)
                  .WithOne()
                  .HasForeignKey(r => r.TopicId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<TechResource>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).HasMaxLength(250).IsRequired();
        });

        modelBuilder.Entity<TechTopicProgress>(entity =>
        {
            entity.ToTable("TechTopicProgress");
            entity.HasKey(progress => progress.Id);
            entity.Property(progress => progress.UserId).HasMaxLength(100).IsRequired();
            entity.Property(progress => progress.TopicId).HasMaxLength(100).IsRequired();
            entity.HasIndex(progress => new { progress.UserId, progress.TopicId }).IsUnique();
            entity.HasOne<TechTopic>()
                .WithMany()
                .HasForeignKey(progress => progress.TopicId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<TechResourceProgress>(entity =>
        {
            entity.ToTable("TechResourceProgress");
            entity.HasKey(progress => progress.Id);
            entity.Property(progress => progress.UserId).HasMaxLength(100).IsRequired();
            entity.HasIndex(progress => new { progress.UserId, progress.ResourceId }).IsUnique();
            entity.HasOne<TechResource>()
                .WithMany()
                .HasForeignKey(progress => progress.ResourceId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<TechPortfolioProject>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.UserId).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();
            entity.PrimitiveCollection(e => e.TechStack);
        });

        modelBuilder.Entity<DailyTimelineDay>(entity =>
        {
            entity.ToTable("DailyTimelineDays");
            entity.HasKey(day => day.Id);
            entity.Property(day => day.UserId).HasMaxLength(100).IsRequired();
            entity.Property(day => day.Date).HasColumnType("date");
            entity.Property(day => day.WakeTime).HasColumnType("time");
            entity.Property(day => day.SleepTime).HasColumnType("time");
            entity.HasIndex(day => new { day.UserId, day.Date }).IsUnique();
            entity.HasMany(day => day.Activities)
                .WithOne()
                .HasForeignKey(activity => activity.DayId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<DailyTimelineActivity>(entity =>
        {
            entity.ToTable("DailyTimelineActivities");
            entity.HasKey(activity => activity.Id);
            entity.Property(activity => activity.Title).HasMaxLength(120).IsRequired();
            entity.Property(activity => activity.Type).HasConversion<string>().HasMaxLength(20);
            entity.Property(activity => activity.Start).HasColumnType("time");
            entity.Property(activity => activity.End).HasColumnType("time");
            entity.Property(activity => activity.Note).HasMaxLength(180);
            entity.Property(activity => activity.LinkedBookTitle).HasMaxLength(250);
            entity.Property(activity => activity.SourceRecordId).HasMaxLength(150);
            entity.Property(activity => activity.SourceModuleKey).HasMaxLength(50);
            entity.Property(activity => activity.Status).HasConversion<string>().HasMaxLength(20);
        });

        modelBuilder.Entity<MockExam>(entity =>
        {
            entity.ToTable("MockExams");
            entity.HasKey(exam => exam.Id);
            entity.Property(exam => exam.UserId).HasMaxLength(100).IsRequired();
            entity.Property(exam => exam.ExamType).HasConversion<string>().HasMaxLength(20);
            entity.Property(exam => exam.Scope).HasConversion<string>().HasMaxLength(20);
            entity.Property(exam => exam.Title).HasMaxLength(160).IsRequired();
            entity.Property(exam => exam.Notes).HasMaxLength(2000);
            entity.Property(exam => exam.StudyNotes).HasMaxLength(2000);
            entity.Property(exam => exam.ReviewTopics).HasMaxLength(2000);
            entity.HasIndex(exam => new { exam.UserId, exam.ExamType, exam.TakenAt });
            entity.HasMany(exam => exam.Results).WithOne().HasForeignKey(result => result.MockExamId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<MockExamResult>(entity =>
        {
            entity.ToTable("MockExamResults");
            entity.HasKey(result => result.Id);
            entity.Property(result => result.SubjectId).HasMaxLength(100).IsRequired();
            entity.Property(result => result.SubjectName).HasMaxLength(150).IsRequired();
            entity.Property(result => result.TopicId).HasMaxLength(100);
            entity.Property(result => result.TopicName).HasMaxLength(150);
            entity.Property(result => result.Notes).HasMaxLength(1000);
            entity.Property(result => result.NetScore).HasPrecision(8, 2);
            entity.Ignore(result => result.TotalCount);
        });
    }
}
