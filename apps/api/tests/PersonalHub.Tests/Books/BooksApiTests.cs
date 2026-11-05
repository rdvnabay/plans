using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using PersonalHub.Tests.Auth;

namespace PersonalHub.Tests.Books;

public sealed class BooksApiTests : IDisposable
{
    private readonly AuthApiFactory factory = new();
    private readonly HttpClient client;

    public BooksApiTests() => client = factory.CreateClient();

    public void Dispose()
    {
        client.Dispose();
        factory.Dispose();
    }

    [Fact]
    public async Task BookCanBeCreatedWithoutStatusAndDefaultsToPlanned()
    {
        var token = await RegisterAsync("kitap-ekleme@example.com");

        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/books");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        request.Content = JsonContent.Create(new
        {
            title = "Dune",
            author = "Frank Herbert",
            isbn = (string?)null,
            category = (string?)null,
            totalPages = 400
        });

        using var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(1, body.GetProperty("data").GetProperty("status").GetInt32());
    }

    private async Task<string> RegisterAsync(string email)
    {
        using var response = await client.PostAsJsonAsync(
            "/api/v1/auth/register",
            new { email, password = "Guclu-Sifre-2026" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<JsonElement>())
            .GetProperty("accessToken")
            .GetString()!;
    }
}
