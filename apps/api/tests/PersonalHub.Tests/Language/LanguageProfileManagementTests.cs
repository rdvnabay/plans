using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Api.Endpoints.UpdateLanguageProfile;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Commands.DeleteProfile;
using PersonalHub.Modules.Languages.Application.Commands.UpdateProfile;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Tests.Language;

public sealed class LanguageProfileManagementTests
{
    private static readonly DateTime CreatedAt = new(2026, 10, 1, 9, 0, 0, DateTimeKind.Utc);

    [Theory]
    [InlineData("b2", "B2")]
    [InlineData(" native ", "Native")]
    public void ChangeLevelNormalizesAndStampsUpdate(string level, string expected)
    {
        var profile = LanguageProfile.Create(Guid.NewGuid(), "user-1", "de", "Almanca", "🇩🇪", "A1", CreatedAt);
        var updatedAt = CreatedAt.AddDays(10);
        profile.ChangeLevel(level, updatedAt);
        Assert.Equal(expected, profile.CurrentLevel);
        Assert.Equal(updatedAt, profile.UpdatedAt);
    }

    [Fact]
    public async Task UpdateChangesOnlyOwnersProfile()
    {
        var repository = new FakeLanguageRepository(LanguageProfile.Create(Guid.NewGuid(), "user-1", "de", "Almanca", "🇩🇪", "A1", CreatedAt));
        var unitOfWork = new CountingUnitOfWork();
        var handler = new UpdateLanguageProfileCommandHandler(repository, unitOfWork, TimeProvider.System);
        var result = await handler.HandleAsync(new UpdateLanguageProfileCommand("user-1", "de", "B1"));
        Assert.Equal(new UpdatedLanguageProfileDto("de", "B1"), result);
        Assert.Equal(1, unitOfWork.SaveCount);
        await Assert.ThrowsAsync<KeyNotFoundException>(() => handler.HandleAsync(new UpdateLanguageProfileCommand("someone-else", "de", "C1")));
    }

    [Fact]
    public async Task DeleteRemovesProfile()
    {
        var repository = new FakeLanguageRepository(LanguageProfile.Create(Guid.NewGuid(), "user-1", "ja", "Japonca", "🇯🇵", "A1", CreatedAt));
        var unitOfWork = new CountingUnitOfWork();
        await new DeleteLanguageProfileCommandHandler(repository, unitOfWork).HandleAsync(new DeleteLanguageProfileCommand("user-1", "ja"));
        Assert.Empty(repository.Profiles);
        await Assert.ThrowsAsync<KeyNotFoundException>(() => new DeleteLanguageProfileCommandHandler(repository, unitOfWork).HandleAsync(new DeleteLanguageProfileCommand("user-1", "ja")));
    }

    [Fact]
    public void ValidatorAcceptsCefrLevelsOnly()
    {
        var validator = new UpdateLanguageProfileRequestValidator();
        Assert.True(validator.Validate(new UpdateLanguageProfileRequest("c2")).IsValid);
        Assert.False(validator.Validate(new UpdateLanguageProfileRequest("B3")).IsValid);
    }

    private sealed class FakeLanguageRepository(params LanguageProfile[] profiles) : ILanguageRepository, ILanguageProfileRepository
    {
        public List<LanguageProfile> Profiles { get; } = [.. profiles];
        public Task<LanguageProfile?> GetTrackedByOwnerAsync(string userId, string languageCode, CancellationToken cancellationToken = default) =>
            Task.FromResult(Profiles.FirstOrDefault(profile => profile.UserId == userId && profile.LanguageCode == languageCode));
        public void Add(LanguageProfile profile) => Profiles.Add(profile);
        public void Remove(LanguageProfile profile) => Profiles.Remove(profile);
        public Task<IReadOnlyList<LanguageProfile>> GetProfilesAsync(string userId, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task<bool> ProfileExistsAsync(string userId, string languageCode, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public void AddProfile(LanguageProfile profile) => throw new NotSupportedException();
        public Task<IReadOnlyDictionary<string, VocabularyCardCounts>> GetCardCountsAsync(string userId, DateTime now, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task<IReadOnlyList<VocabularyCard>> GetCardsByLanguageAsync(string userId, string languageCode, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task<VocabularyCard?> GetOwnedCardAsync(string userId, Guid cardId, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public void AddCard(VocabularyCard card) => throw new NotSupportedException();
        public void RemoveCard(VocabularyCard card) => throw new NotSupportedException();
    }

    private sealed class CountingUnitOfWork : IUnitOfWork
    {
        public int SaveCount { get; private set; }
        public Task SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            SaveCount += 1;
            return Task.CompletedTask;
        }
    }
}
