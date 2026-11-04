using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Tests.Identity;

public sealed class CurrentUserExtensionsTests
{
    [Fact]
    public void RequireUserIdReturnsParsedGuid()
    {
        var expected = Guid.NewGuid();
        var currentUser = new TestCurrentUser(expected.ToString());

        var actual = currentUser.RequireUserId();

        Assert.Equal(expected, actual);
    }

    [Theory]
    [InlineData("")]
    [InlineData("not-a-guid")]
    public void RequireUserIdThrowsWhenIdentifierIsInvalid(string identifier)
    {
        var currentUser = new TestCurrentUser(identifier);

        Assert.Throws<MissingUserIdentityException>(() => currentUser.RequireUserId());
    }

    private sealed class TestCurrentUser(string id) : ICurrentUser
    {
        public string Id { get; } = id;
    }
}
