using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

namespace PersonalHub.Tests.Auth;

public sealed class AccountRecoveryTests : IDisposable
{
    private const string Password = "Guclu-Sifre-2026";
    private const string NewPassword = "Yeni-Guclu-Sifre-2027";
    private const string ResetSubject = "şifre sıfırlama";
    private const string ConfirmSubject = "e-posta doğrulama";
    private readonly AuthApiFactory factory = new();
    private readonly HttpClient client;

    public AccountRecoveryTests() => client = factory.CreateClient();

    public void Dispose()
    {
        client.Dispose();
        factory.Dispose();
    }

    [Fact]
    public async Task Register_SendsConfirmationCode_ThatConfirmsTheEmail()
    {
        var tokens = await RegisterAsync("dogrula@example.com");
        Assert.False(await EmailConfirmedAsync(tokens));

        var code = await factory.Mailbox.WaitForCodeAsync("dogrula@example.com", ConfirmSubject);
        using var wrong = await PostAuthorizedAsync("/api/v1/auth/confirm-email", new { code = "000000" == code ? "111111" : "000000" }, tokens.AccessToken);
        Assert.Equal(HttpStatusCode.BadRequest, wrong.StatusCode);

        using var confirmed = await PostAuthorizedAsync("/api/v1/auth/confirm-email", new { code }, tokens.AccessToken);
        Assert.Equal(HttpStatusCode.NoContent, confirmed.StatusCode);
        Assert.True(await EmailConfirmedAsync(tokens));
    }

    [Fact]
    public async Task ConfirmEmail_LocksAfterRepeatedWrongCodes()
    {
        var tokens = await RegisterAsync("tahmin@example.com");
        var code = await factory.Mailbox.WaitForCodeAsync("tahmin@example.com", ConfirmSubject);
        var wrongCode = code == "000000" ? "111111" : "000000";

        for (var attempt = 0; attempt < 5; attempt++)
        {
            using var failed = await PostAuthorizedAsync("/api/v1/auth/confirm-email", new { code = wrongCode }, tokens.AccessToken);
        }

        using var locked = await PostAuthorizedAsync("/api/v1/auth/confirm-email", new { code }, tokens.AccessToken);
        Assert.Equal(HttpStatusCode.TooManyRequests, locked.StatusCode);
        Assert.False(await EmailConfirmedAsync(tokens));
    }

    [Fact]
    public async Task ResendConfirmation_SendsANewCode()
    {
        var tokens = await RegisterAsync("tekrar@example.com");
        await factory.Mailbox.WaitForCodeAsync("tekrar@example.com", ConfirmSubject);

        using var resend = await PostAuthorizedAsync("/api/v1/auth/resend-confirmation", new { }, tokens.AccessToken);

        Assert.Equal(HttpStatusCode.NoContent, resend.StatusCode);
        Assert.NotEmpty(await factory.Mailbox.WaitForCodeAsync("tekrar@example.com", ConfirmSubject, previousCount: 1));
    }

    [Fact]
    public async Task ForgotPassword_AnswersTheSameForUnknownAddresses_AndSendsNothing()
    {
        using var response = await client.PostAsJsonAsync("/api/v1/auth/forgot-password", new { email = "hic-yok@example.com" });

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await Task.Delay(200);
        Assert.Equal(0, factory.Mailbox.CountFor("hic-yok@example.com"));
    }

    [Fact]
    public async Task ResetPassword_ChangesPassword_SignsIn_AndEndsOtherSessions()
    {
        var oldSession = await RegisterAsync("unuttum@example.com");
        using var forgot = await client.PostAsJsonAsync("/api/v1/auth/forgot-password", new { email = "unuttum@example.com" });
        Assert.Equal(HttpStatusCode.NoContent, forgot.StatusCode);
        var code = await factory.Mailbox.WaitForCodeAsync("unuttum@example.com", ResetSubject);

        using var wrong = await client.PostAsJsonAsync("/api/v1/auth/reset-password", new { email = "unuttum@example.com", code = code == "000000" ? "111111" : "000000", newPassword = NewPassword });
        Assert.Equal(HttpStatusCode.BadRequest, wrong.StatusCode);

        using var reset = await client.PostAsJsonAsync("/api/v1/auth/reset-password", new { email = "unuttum@example.com", code, newPassword = NewPassword });
        Assert.Equal(HttpStatusCode.OK, reset.StatusCode);
        var newSession = (await reset.Content.ReadFromJsonAsync<Tokens>())!;

        Assert.True(await EmailConfirmedAsync(newSession));
        Assert.Equal(HttpStatusCode.Unauthorized, await LoginStatusAsync("unuttum@example.com", Password));
        Assert.Equal(HttpStatusCode.OK, await LoginStatusAsync("unuttum@example.com", NewPassword));
        using var oldRefresh = await client.PostAsJsonAsync("/api/v1/auth/refresh", new { refreshToken = oldSession.RefreshToken });
        Assert.Equal(HttpStatusCode.Unauthorized, oldRefresh.StatusCode);

        // The security stamp changed, so the same code cannot be used twice.
        using var replay = await client.PostAsJsonAsync("/api/v1/auth/reset-password", new { email = "unuttum@example.com", code, newPassword = "Ucuncu-Sifre-2028!" });
        Assert.Equal(HttpStatusCode.BadRequest, replay.StatusCode);
    }

    [Fact]
    public async Task ResetPassword_RejectsWeakPassword_WithoutBurningTheCode()
    {
        await RegisterAsync("zayif-yeni@example.com");
        using var forgot = await client.PostAsJsonAsync("/api/v1/auth/forgot-password", new { email = "zayif-yeni@example.com" });
        var code = await factory.Mailbox.WaitForCodeAsync("zayif-yeni@example.com", ResetSubject);

        using var weak = await client.PostAsJsonAsync("/api/v1/auth/reset-password", new { email = "zayif-yeni@example.com", code, newPassword = "kisa" });
        Assert.Equal(HttpStatusCode.BadRequest, weak.StatusCode);
        Assert.Contains("en az 12 karakter", await weak.Content.ReadAsStringAsync(), StringComparison.Ordinal);

        using var strong = await client.PostAsJsonAsync("/api/v1/auth/reset-password", new { email = "zayif-yeni@example.com", code, newPassword = NewPassword });
        Assert.Equal(HttpStatusCode.OK, strong.StatusCode);
    }

    [Fact]
    public async Task ResetPassword_UnknownAccountLooksLikeAWrongCode()
    {
        using var response = await client.PostAsJsonAsync("/api/v1/auth/reset-password", new { email = "hic-yok@example.com", code = "123456", newPassword = NewPassword });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("Kod geçersiz", await response.Content.ReadAsStringAsync(), StringComparison.Ordinal);
    }

    [Fact]
    public async Task ConfirmedConfiguredEmail_ReceivesAdministratorRole_OnNextSignIn()
    {
        var tokens = await RegisterAsync(AuthApiFactory.AdminEmail);
        var code = await factory.Mailbox.WaitForCodeAsync(AuthApiFactory.AdminEmail, ConfirmSubject);
        using var confirmed = await PostAuthorizedAsync("/api/v1/auth/confirm-email", new { code }, tokens.AccessToken);
        Assert.Equal(HttpStatusCode.NoContent, confirmed.StatusCode);

        using var login = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = AuthApiFactory.AdminEmail, password = Password });
        var signedIn = (await login.Content.ReadFromJsonAsync<Tokens>())!;
        using var me = await GetAuthorizedAsync("/api/v1/auth/me", signedIn.AccessToken);
        var roles = (await me.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").GetProperty("roles").EnumerateArray().Select(role => role.GetString() ?? "");
        Assert.Equal(["Administrator"], roles);
    }

    private async Task<Tokens> RegisterAsync(string email)
    {
        using var response = await client.PostAsJsonAsync("/api/v1/auth/register", new { email, password = Password });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<Tokens>())!;
    }

    private async Task<HttpStatusCode> LoginStatusAsync(string email, string password)
    {
        using var response = await client.PostAsJsonAsync("/api/v1/auth/login", new { email, password });
        return response.StatusCode;
    }

    private async Task<bool> EmailConfirmedAsync(Tokens tokens)
    {
        using var me = await GetAuthorizedAsync("/api/v1/auth/me", tokens.AccessToken);
        return (await me.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").GetProperty("emailConfirmed").GetBoolean();
    }

    private async Task<HttpResponseMessage> PostAuthorizedAsync(string path, object body, string accessToken)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, path) { Content = JsonContent.Create(body) };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
        return await client.SendAsync(request);
    }

    private async Task<HttpResponseMessage> GetAuthorizedAsync(string path, string accessToken)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, path);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
        return await client.SendAsync(request);
    }

    private sealed record Tokens(string TokenType, string AccessToken, int ExpiresIn, string RefreshToken);
}
