using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.Budget.Infrastructure.Persistence;

#nullable disable

namespace PersonalHub.Modules.Budget.Infrastructure.Persistence.Migrations;

[DbContext(typeof(BudgetDbContext))]
internal sealed partial class BudgetDbContextModelSnapshot : ModelSnapshot
{
    protected override void BuildModel(ModelBuilder modelBuilder)
    {
#pragma warning disable 612, 618
        modelBuilder
            .HasAnnotation("ProductVersion", "10.0.13")
            .HasAnnotation("Relational:MaxIdentifierLength", 128);

        modelBuilder.HasDefaultSchema("budget");

        SqlServerModelBuilderExtensions.UseIdentityColumns(modelBuilder);

        modelBuilder.Entity("PersonalHub.Modules.Budget.Domain.Budget.BudgetEntry", entity =>
        {
            entity.Property<Guid>("Id")
                .ValueGeneratedOnAdd()
                .HasColumnType("uniqueidentifier");
            entity.Property<decimal>("Amount")
                .HasPrecision(12, 2)
                .HasColumnType("decimal(12,2)");
            entity.Property<string>("Category")
                .IsRequired()
                .HasMaxLength(80)
                .HasColumnType("nvarchar(80)");
            entity.Property<DateTime>("CreatedAt").HasColumnType("datetime2");
            entity.Property<string>("Description")
                .HasMaxLength(240)
                .HasColumnType("nvarchar(240)");
            entity.Property<DateOnly>("EntryDate").HasColumnType("date");
            entity.Property<string>("MemberName")
                .HasMaxLength(100)
                .HasColumnType("nvarchar(100)");
            entity.Property<int>("Scope").HasColumnType("int");
            entity.Property<int>("Type").HasColumnType("int");
            entity.Property<DateTime>("UpdatedAt").HasColumnType("datetime2");
            entity.Property<string>("UserId")
                .IsRequired()
                .HasMaxLength(100)
                .HasColumnType("nvarchar(100)");
            entity.HasKey("Id");
            entity.HasIndex("UserId", "Scope", "EntryDate");
            entity.ToTable("BudgetEntries", "budget");
        });
#pragma warning restore 612, 618
    }
}
