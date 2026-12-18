using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Reqnroll;
using RukuBookings.E2E.Steps;

namespace RukuBookings.E2E.Support;

/// <summary>
/// The journeys act only through the UI; the API is used only to remove what they create.
/// Records are matched narrowly: the "Website Audit" service and its availability and bookings,
/// and accounts on the reserved example.test domain the actors register with.
/// </summary>
[Binding]
public sealed class BookingData(ScenarioContext scenarioContext)
{
    public const string Service = "Website Audit";
    private const string TestEmailDomain = "@example.test";

    // After Hooks.BeforeScenarioAsync (default order 10000), which sets CurrentUser and Password.
    [BeforeScenario("booking", Order = 20000)]
    public Task RemoveLeftoversAsync() => RemoveTestDataAsync();

    // Before Hooks.AfterScenarioAsync closes the browser and releases the account.
    [AfterScenario("booking", Order = 10)]
    public Task CleanUpAsync() => RemoveTestDataAsync();

    private async Task RemoveTestDataAsync()
    {
        using var api = new HttpClient { BaseAddress = new Uri(Hooks.ApiBaseUrl) };

        var login = await api.PostAsJsonAsync("auth/login", new
        {
            email = scenarioContext["CurrentUser"].ToString(),
            uid = scenarioContext["Password"].ToString()
        });
        login.EnsureSuccessStatusCode();
        var token = (await login.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("token").GetString();
        api.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        await DeleteWhere(api, "schedules", r => Strings(r, "services").Contains(Service));
        await DeleteWhere(api, "availabilities", r => Strings(r, "services").Contains(Service));
        await DeleteWhere(api, "services", r => Text(r, "title") == Service);
        await DeleteWhere(api, "users", r => (Text(r, "email") ?? "").EndsWith(TestEmailDomain, StringComparison.OrdinalIgnoreCase));
    }

    private static async Task DeleteWhere(HttpClient api, string resource, Func<JsonElement, bool> matches)
    {
        var rows = await api.GetFromJsonAsync<JsonElement[]>(resource) ?? [];
        foreach (var row in rows.Where(matches))
        {
            var id = row.GetProperty("id").ToString();
            (await api.DeleteAsync($"{resource}/{id}")).EnsureSuccessStatusCode();
        }
    }

    private static string? Text(JsonElement row, string name) =>
        row.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;

    private static List<string> Strings(JsonElement row, string name) =>
        row.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.Array
            ? [.. v.EnumerateArray().Select(x => x.ToString())]
            : [];
}
