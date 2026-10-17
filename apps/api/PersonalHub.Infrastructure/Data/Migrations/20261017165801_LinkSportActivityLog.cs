using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class LinkSportActivityLog : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "SourceRecordId",
                table: "StudySessions",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_StudySessions_UserId_SourceRecordId",
                table: "StudySessions",
                columns: new[] { "UserId", "SourceRecordId" });

            // Var olan spor günlük kayıtlarını seanslarına bağla: eski kod günlük kaydını seansın oluşturulma anıyla
            // (aynı DateTime değeri) yazıyordu, eşleşme kullanıcı + branş + bu an ile yapılır. Bağlanan kayıtların
            // zamanı antrenman tarihine, süresi/notu seansın güncel haline çekilir (sonradan yapılan güncellemeler
            // günlüğe yansımıyordu). Eşleşmeyen kayıtlara dokunulmaz.
            migrationBuilder.Sql("""
                WITH matches AS (
                    SELECT entry.Id AS LogId,
                           sport.Id AS SportId,
                           ROW_NUMBER() OVER (PARTITION BY sport.Id ORDER BY entry.Id) AS SportRank,
                           ROW_NUMBER() OVER (PARTITION BY entry.Id ORDER BY sport.Id) AS LogRank
                    FROM StudySessions AS entry
                    INNER JOIN SportSessions AS sport
                        ON sport.UserId = entry.UserId
                       AND sport.Branch = entry.SubjectId
                       AND sport.CreatedAt = entry.CreatedAt
                    WHERE entry.ModuleType = 3 AND entry.SourceRecordId IS NULL
                )
                UPDATE entry
                SET entry.SourceRecordId = sport.Id,
                    entry.CreatedAt = sport.SessionDate,
                    entry.DurationMinutes = sport.DurationMinutes,
                    entry.Notes = sport.Notes,
                    entry.SubjectName = CONCAT(sport.Branch, N' Seansı'),
                    entry.UpdatedAt = SYSUTCDATETIME()
                FROM StudySessions AS entry
                INNER JOIN matches ON matches.LogId = entry.Id AND matches.SportRank = 1 AND matches.LogRank = 1
                INNER JOIN SportSessions AS sport ON sport.Id = matches.SportId;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_StudySessions_UserId_SourceRecordId",
                table: "StudySessions");

            migrationBuilder.DropColumn(
                name: "SourceRecordId",
                table: "StudySessions");
        }
    }
}
