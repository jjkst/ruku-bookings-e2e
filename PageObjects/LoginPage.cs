// Generated from ruku-bookings.ui.json, extracted from the Ruku Bookings source.
// Each locator cites the template line it came from; regenerate rather than edit by hand.
using Microsoft.Playwright;
using RukuBookings.E2E.Steps;
using RukuBookings.E2E.Support;

namespace RukuBookings.E2E.PageObjects;

public class LoginPage(PlaywrightContext context) : BasePage(context)
{
    // pages/login/login.component.html:29
    private ILocator EmailField => _page.GetByLabel("Email");
    // pages/login/login.component.html:36
    private ILocator PasswordField => _page.GetByLabel("Password");
    // pages/login/login.component.html:52
    private ILocator DisplayNameField => _page.GetByLabel("Display Name");
    // pages/login/login.component.html:42
    private ILocator SignInButton => _page.GetByRole(AriaRole.Button, new() { Name = "Sign In", Exact = true });
    // pages/login/login.component.html:71
    private ILocator CreateAccountButton => _page.GetByRole(AriaRole.Button, new() { Name = "Create Account", Exact = true });
    // pages/login/login.component.html:80 (no href, so matched by text)
    private ILocator RegisterLink => _page.GetByText("Register", new() { Exact = true });
    // pages/login/login.component.html:83 (no href, so matched by text)
    private ILocator SignInLink => _page.GetByText("Sign In", new() { Exact = true });

    public async Task Open()
    {
        await _page.GotoAsync(new Uri(new Uri(Hooks.Url), "login").ToString());
    }

    public async Task FillEmail(string value)
    {
        await EmailField.FillAsync(value);
    }

    public async Task FillPassword(string value)
    {
        await PasswordField.FillAsync(value);
    }

    public async Task FillDisplayName(string value)
    {
        await DisplayNameField.FillAsync(value);
    }

    public async Task ClickSignIn()
    {
        await SignInButton.ClickAsync();
    }

    public async Task ClickCreateAccount()
    {
        await CreateAccountButton.ClickAsync();
    }

    public async Task ClickRegisterLink()
    {
        await RegisterLink.ClickAsync();
    }

    public async Task ClickSignInLink()
    {
        await SignInLink.ClickAsync();
    }
}
