using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

namespace PersonalHub.Tests.Auth;

public sealed class AuthFlowTests : IDisposable
{
    private const string Password = "Guclu-Sifre-2026";
    private readonly AuthApiFactory factory = new();
    private readonly HttpClient client;

    public AuthFlowTests() => client = factory.CreateClient();

    public void Dispose()
    {
        client.Dispose();
        factory.Dispose();
    }

    [Fact]
    public async Task Register_ReturnsTokens_ThatAuthorizeProtectedEndpoints()
    {
        var tokens = await RegisterAsync("ayse@example.com");

        Assert.Equal("Bearer", tokens.TokenType);
        Assert.Equal(15 * 60, tokens.ExpiresIn);
        Assert.Equal(43, tokens.RefreshToken.Length);

        using var me = await GetAsync("/api/v1/auth/me", tokens.AccessToken);
        Assert.Equal(HttpStatusCode.OK, me.StatusCode);
        var body = await me.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("ayse@example.com", body.GetProperty("data").GetProperty("email").GetString());
        Assert.Contains("password", body.GetProperty("data").GetProperty("providers").EnumerateArray().Select(item => item.GetString()));
    }

    [Fact]
    public async Task ProtectedEndpoint_RejectsMissingTamperedAndGuestCredentials()
    {
        var tokens = await RegisterAsync("ali@example.com");

        using var anonymous = await client.GetAsync("/api/v1/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, anonymous.StatusCode);

        var tampered = tokens.AccessToken[..^4] + (tokens.AccessToken.EndsWith("AAAA", StringComparison.Ordinal) ? "BBBB" : "AAAA");
        using var forged = await GetAsync("/api/v1/auth/me", tampered);
        Assert.Equal(HttpStatusCode.Unauthorized, forged.StatusCode);

        // Guest access is not supported and guest headers are rejected.
        using var guestRequest = new HttpRequestMessage(HttpMethod.Get, "/api/v1/user-preferences");
        guestRequest.Headers.Add("X-PersonalHub-Guest", "true");
        using var guest = await client.SendAsync(guestRequest);
        Assert.Equal(HttpStatusCode.Unauthorized, guest.StatusCode);
    }

    [Fact]
    public async Task Register_RejectsWeakPasswordWithTurkishMessages()
    {
        using var response = await client.PostAsJsonAsync("/api/v1/auth/register", new { email = "zayif@example.com", password = "kisa" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var text = await response.Content.ReadAsStringAsync();
        Assert.Contains("en az 10 karakter", text, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Register_AcceptsTenCharacterPasswordWithoutCompositionRules()
    {
        // 10 karakterli, büyük harf, rakam veya sembol içermeyen şifre kabul edilir (NIST SP 800-63B).
        using var response = await client.PostAsJsonAsync("/api/v1/auth/register", new { email = "sade-on@example.com", password = "sadeceonlu" });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Login_UsesTheSameGenericErrorForUnknownAccountsAndWrongPasswords()
    {
        await RegisterAsync("mehmet@example.com");

        using var wrongPassword = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "mehmet@example.com", password = "Yanlis-Sifre-2026" });
        using var unknownAccount = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "yok@example.com", password = Password });

        Assert.Equal(HttpStatusCode.Unauthorized, wrongPassword.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, unknownAccount.StatusCode);
        Assert.Equal(await DetailAsync(wrongPassword), await DetailAsync(unknownAccount));

        using var ok = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "mehmet@example.com", password = Password });
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
    }

    [Fact]
    public async Task Login_LocksTheAccountAfterRepeatedFailures()
    {
        await RegisterAsync("kilit@example.com");
        for (var attempt = 0; attempt < 5; attempt++)
        {
            using var failed = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "kilit@example.com", password = "Yanlis-Sifre-2026" });
        }

        using var locked = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "kilit@example.com", password = Password });
        Assert.Equal(HttpStatusCode.TooManyRequests, locked.StatusCode);
    }

    [Fact]
    public async Task Refresh_RotatesTokens_AndReuseRevokesTheWholeSession()
    {
        var first = await RegisterAsync("rotasyon@example.com");

        var second = await RefreshAsync(first.RefreshToken);
        Assert.NotNull(second);
        Assert.NotEqual(first.RefreshToken, second.RefreshToken);

        // Replaying the consumed token looks like theft: it fails and the newer token dies with it.
        Assert.Null(await RefreshAsync(first.RefreshToken));
        Assert.Null(await RefreshAsync(second.RefreshToken));

        // Other sign-ins (another device) are unaffected.
        using var login = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "rotasyon@example.com", password = Password });
        var other = await login.Content.ReadFromJsonAsync<Tokens>();
        Assert.NotNull(await RefreshAsync(other!.RefreshToken));
    }

    [Fact]
    public async Task Logout_RevokesTheRefreshToken()
    {
        var tokens = await RegisterAsync("cikis@example.com");

        using var logout = await client.PostAsJsonAsync("/api/v1/auth/logout", new { refreshToken = tokens.RefreshToken });
        Assert.Equal(HttpStatusCode.NoContent, logout.StatusCode);
        Assert.Null(await RefreshAsync(tokens.RefreshToken));

        // Unknown tokens are accepted silently so logout cannot be used as a token oracle.
        using var unknown = await client.PostAsJsonAsync("/api/v1/auth/logout", new { refreshToken = new string('x', 43) });
        Assert.Equal(HttpStatusCode.NoContent, unknown.StatusCode);
    }

    [Fact]
    public async Task LogoutAll_RevokesEverySession()
    {
        var phone = await RegisterAsync("hepsi@example.com");
        using var login = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "hepsi@example.com", password = Password });
        var laptop = (await login.Content.ReadFromJsonAsync<Tokens>())!;

        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/auth/logout-all");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", phone.AccessToken);
        using var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Null(await RefreshAsync(phone.RefreshToken));
        Assert.Null(await RefreshAsync(laptop.RefreshToken));
    }

    [Fact]
    public async Task Google_CreatesAccountOnce_AndSignsInTheSameUserLater()
    {
        var first = await GoogleAsync("google|sub-1|zeynep@gmail.com|true");
        var second = await GoogleAsync("google|sub-1|zeynep@gmail.com|true");

        Assert.Equal(await UserIdAsync(first!), await UserIdAsync(second!));
        using var me = await GetAsync("/api/v1/auth/me", second!.AccessToken);
        var data = (await me.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data");
        Assert.False(data.GetProperty("hasPassword").GetBoolean());
        Assert.Equal(["google"], data.GetProperty("providers").EnumerateArray().Select(item => item.GetString()));
    }

    [Fact]
    public async Task Google_RejectsInvalidOrUnverifiedTokens()
    {
        Assert.Null(await GoogleAsync("not-a-google-token"));
        Assert.Null(await GoogleAsync("google|sub-2|dogrulanmamis@gmail.com|false"));
    }

    [Fact]
    public async Task Google_TakesOverUnverifiedLocalAccount_AndDisablesItsPassword()
    {
        // Someone registered the victim's address with a password they know (no e-mail verification).
        var squatter = await RegisterAsync("kurban@gmail.com");

        var google = await GoogleAsync("google|sub-3|kurban@gmail.com|true");

        Assert.NotNull(google);
        Assert.Equal(await UserIdAsync(squatter), await UserIdAsync(google!));
        using var passwordLogin = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "kurban@gmail.com", password = Password });
        Assert.Equal(HttpStatusCode.Unauthorized, passwordLogin.StatusCode);
        Assert.Null(await RefreshAsync(squatter.RefreshToken));
    }

    [Fact]
    public async Task AdministratorRole_IsGrantedOnlyToVerifiedConfiguredEmail()
    {
        var unverified = await RegisterAsync(AuthApiFactory.AdminEmail);
        Assert.Empty(await RolesAsync(unverified));

        var verified = await GoogleAsync($"google|sub-admin|{AuthApiFactory.AdminEmail}|true");
        Assert.Equal(["Administrator"], await RolesAsync(verified!));
    }

    [Fact]
    public async Task CredentialEndpoints_AreRateLimitedPerClient()
    {
        using var limited = new AuthApiFactory { CredentialsPermitLimit = 2 };
        using var limitedClient = limited.CreateClient();

        for (var attempt = 0; attempt < 2; attempt++)
        {
            using var allowed = await limitedClient.PostAsJsonAsync("/api/v1/auth/login", new { email = "x@example.com", password = Password });
            Assert.Equal(HttpStatusCode.Unauthorized, allowed.StatusCode);
        }

        using var blocked = await limitedClient.PostAsJsonAsync("/api/v1/auth/login", new { email = "x@example.com", password = Password });
        Assert.Equal(HttpStatusCode.TooManyRequests, blocked.StatusCode);
    }

    private async Task<Tokens> RegisterAsync(string email)
    {
        using var response = await client.PostAsJsonAsync("/api/v1/auth/register", new { email, password = Password });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<Tokens>())!;
    }

    private async Task<Tokens?> RefreshAsync(string refreshToken)
    {
        using var response = await client.PostAsJsonAsync("/api/v1/auth/refresh", new { refreshToken });
        return response.IsSuccessStatusCode ? await response.Content.ReadFromJsonAsync<Tokens>() : null;
    }

    private async Task<Tokens?> GoogleAsync(string idToken)
    {
        using var response = await client.PostAsJsonAsync("/api/v1/auth/google", new { idToken });
        return response.IsSuccessStatusCode ? await response.Content.ReadFromJsonAsync<Tokens>() : null;
    }

    private async Task<HttpResponseMessage> GetAsync(string path, string accessToken)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, path);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
        return await client.SendAsync(request);
    }

    private async Task<string?> UserIdAsync(Tokens tokens)
    {
        using var me = await GetAsync("/api/v1/auth/me", tokens.AccessToken);
        return (await me.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").GetProperty("id").GetString();
    }

    private async Task<string[]> RolesAsync(Tokens tokens)
    {
        using var me = await GetAsync("/api/v1/auth/me", tokens.AccessToken);
        return (await me.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").GetProperty("roles").EnumerateArray().Select(item => item.GetString() ?? "").ToArray();
    }

    private static async Task<string?> DetailAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("detail").GetString();

    private sealed record Tokens(string TokenType, string AccessToken, int ExpiresIn, string RefreshToken);
}
