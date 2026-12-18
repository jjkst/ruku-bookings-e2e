using Microsoft.Playwright;
using RukuBookings.E2E.PageObjects;
using RukuBookings.E2E.Support;
using Reqnroll;

namespace RukuBookings.E2E.Support;

/// <summary>
/// Each person in a scenario (owner, customer, Alice, Bob) gets their own browser context,
/// the way two people use two browsers. Switching actor points PlaywrightContext.CurrentPage
/// at that person's page, so every page object acts as whoever is current.
/// </summary>
public sealed class BookingActors(PlaywrightContext context, IBrowser browser, ScenarioContext scenarioContext, LoginPage loginPage)
{
    /// <summary>Unique per scenario, so notes and emails from one run never match another's.</summary>
    public string RunId { get; } = Guid.NewGuid().ToString("N")[..8];

    public string Current { get; private set; } = "";

    private readonly Dictionary<string, IPage> _pages = new(StringComparer.OrdinalIgnoreCase);

    /// <summary>Switches to the actor, signing in (owner) or registering (anyone else) on first use.</summary>
    public async Task As(string actor)
    {
        actor = actor.ToLowerInvariant();
        Current = actor;

        if (_pages.TryGetValue(actor, out var existing))
        {
            context.CurrentPage = existing;
            return;
        }

        var session = await browser.NewContextAsync();
        var page = await session.NewPageAsync();
        page.SetDefaultTimeout(TestConstants.DefaultTimeout * 2);
        _pages[actor] = page;
        context.CurrentPage = page;

        await loginPage.Open();
        if (actor == "owner")
        {
            await loginPage.FillEmail(scenarioContext["CurrentUser"].ToString()!);
            await loginPage.FillPassword(scenarioContext["Password"].ToString()!);
            await loginPage.ClickSignIn();
        }
        else
        {
            await loginPage.ClickRegisterLink();
            await loginPage.FillDisplayName(DisplayName(actor));
            await loginPage.FillEmail(Email(actor));
            await loginPage.FillPassword($"pw-{actor}-{RunId}");
            await loginPage.ClickCreateAccount();
        }
        await page.WaitForURLAsync("**/features/**");
    }

    public string DisplayName(string actor) => $"{char.ToUpperInvariant(actor[0])}{actor[1..]} {RunId}";

    public string Email(string actor) => $"{actor.ToLowerInvariant()}.{RunId}@example.test";

    /// <summary>The note an actor puts on their booking, which identifies it in any list.</summary>
    public string Note(string actor) => $"{actor.ToLowerInvariant()} booking {RunId}";
}
