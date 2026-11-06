using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;

#nullable disable
#pragma warning disable MA0051

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence.Migrations;

[DbContext(typeof(ExamsDbContext))]
internal sealed partial class ExamsDbContextModelSnapshot : ModelSnapshot
{
    protected override void BuildModel(ModelBuilder modelBuilder)
    {
#pragma warning disable 612, 618
        modelBuilder
            .HasDefaultSchema("exams")
            .HasAnnotation("ProductVersion", "10.0.13")
            .HasAnnotation("Relational:MaxIdentifierLength", 128);

        SqlServerModelBuilderExtensions.UseIdentityColumns(modelBuilder);

        modelBuilder.Entity("PersonalHub.Modules.Exams.Domain.ExamSubject", b =>
            {
                b.Property<string>("Id")
                    .HasMaxLength(100)
                    .HasColumnType("nvarchar(100)");

                b.Property<int>("ExamType")
                    .HasColumnType("int");

                b.Property<string>("Icon")
                    .IsRequired()
                    .HasColumnType("nvarchar(max)");

                b.Property<string>("Name")
                    .IsRequired()
                    .HasMaxLength(150)
                    .HasColumnType("nvarchar(150)");

                b.HasKey("Id");

                b.ToTable("ExamSubjects", "exams");
            });

        modelBuilder.Entity("PersonalHub.Modules.Exams.Domain.ExamTopic", b =>
            {
                b.Property<string>("Id")
                    .HasMaxLength(100)
                    .HasColumnType("nvarchar(100)");

                b.Property<string>("ExamSubjectId")
                    .HasColumnType("nvarchar(100)");

                b.Property<string>("Name")
                    .IsRequired()
                    .HasMaxLength(200)
                    .HasColumnType("nvarchar(200)");

                b.Property<int>("Order")
                    .HasColumnType("int");

                b.Property<string>("OwnerUserId")
                    .HasMaxLength(100)
                    .HasColumnType("nvarchar(100)");

                b.HasKey("Id");

                b.HasIndex("ExamSubjectId");

                b.HasIndex("OwnerUserId");

                b.ToTable("ExamTopics", "exams");
            });

        modelBuilder.Entity("PersonalHub.Modules.Exams.Domain.MockExam", b =>
            {
                b.Property<Guid>("Id")
                    .HasColumnType("uniqueidentifier");

                b.Property<DateTime>("CreatedAt")
                    .HasColumnType("datetime2");

                b.Property<int>("DurationMinutes")
                    .HasColumnType("int");

                b.Property<string>("ExamType")
                    .IsRequired()
                    .HasMaxLength(20)
                    .HasColumnType("nvarchar(20)");

                b.Property<string>("Notes")
                    .HasMaxLength(2000)
                    .HasColumnType("nvarchar(2000)");

                b.Property<string>("ReviewTopics")
                    .HasMaxLength(2000)
                    .HasColumnType("nvarchar(2000)");

                b.Property<string>("Scope")
                    .IsRequired()
                    .HasMaxLength(20)
                    .HasColumnType("nvarchar(20)");

                b.Property<string>("StudyNotes")
                    .HasMaxLength(2000)
                    .HasColumnType("nvarchar(2000)");

                b.Property<DateTime>("TakenAt")
                    .HasColumnType("datetime2");

                b.Property<string>("Title")
                    .IsRequired()
                    .HasMaxLength(160)
                    .HasColumnType("nvarchar(160)");

                b.Property<double>("TotalNet")
                    .HasColumnType("float");

                b.Property<string>("UserId")
                    .IsRequired()
                    .HasMaxLength(100)
                    .HasColumnType("nvarchar(100)");

                b.HasKey("Id");

                b.HasIndex("UserId", "ExamType", "TakenAt");

                b.ToTable("MockExams", "exams");
            });

        modelBuilder.Entity("PersonalHub.Modules.Exams.Domain.MockExamResult", b =>
            {
                b.Property<Guid>("Id")
                    .HasColumnType("uniqueidentifier");

                b.Property<int>("CorrectCount")
                    .HasColumnType("int");

                b.Property<int>("DurationMinutes")
                    .HasColumnType("int");

                b.Property<int>("EmptyCount")
                    .HasColumnType("int");

                b.Property<int>("IncorrectCount")
                    .HasColumnType("int");

                b.Property<Guid>("MockExamId")
                    .HasColumnType("uniqueidentifier");

                b.Property<double>("NetScore")
                    .HasPrecision(8, 2)
                    .HasColumnType("float(8)");

                b.Property<string>("Notes")
                    .HasMaxLength(1000)
                    .HasColumnType("nvarchar(1000)");

                b.Property<string>("SubjectId")
                    .IsRequired()
                    .HasMaxLength(100)
                    .HasColumnType("nvarchar(100)");

                b.Property<string>("SubjectName")
                    .IsRequired()
                    .HasMaxLength(150)
                    .HasColumnType("nvarchar(150)");

                b.Property<string>("TopicId")
                    .HasMaxLength(100)
                    .HasColumnType("nvarchar(100)");

                b.Property<string>("TopicName")
                    .HasMaxLength(150)
                    .HasColumnType("nvarchar(150)");

                b.HasKey("Id");

                b.HasIndex("MockExamId");

                b.ToTable("MockExamResults", "exams");
            });

        modelBuilder.Entity("PersonalHub.Modules.Exams.Domain.ExamTopic", b =>
            {
                b.HasOne("PersonalHub.Modules.Exams.Domain.ExamSubject", null)
                    .WithMany("Topics")
                    .HasForeignKey("ExamSubjectId")
                    .OnDelete(DeleteBehavior.Cascade);
            });

        modelBuilder.Entity("PersonalHub.Modules.Exams.Domain.MockExamResult", b =>
            {
                b.HasOne("PersonalHub.Modules.Exams.Domain.MockExam", null)
                    .WithMany("Results")
                    .HasForeignKey("MockExamId")
                    .OnDelete(DeleteBehavior.Cascade)
                    .IsRequired();
            });

        modelBuilder.Entity("PersonalHub.Modules.Exams.Domain.ExamSubject", b =>
            {
                b.Navigation("Topics");
            });

        modelBuilder.Entity("PersonalHub.Modules.Exams.Domain.MockExam", b =>
            {
                b.Navigation("Results");
            });
#pragma warning restore 612, 618
    }
}
