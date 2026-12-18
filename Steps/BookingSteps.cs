// Generated from Booking.feature (step 5), then wired to the page objects (step 6).
// 19 of 32 bodies call the page objects; the rest were written by a person, each marked with why.
// BookingActors (one browser per person) and BookingText (the doc's wording → the app's formats)
// are support code written once per app.
using RukuBookings.E2E.PageObjects;
using RukuBookings.E2E.Support;
using Microsoft.Playwright;
using Reqnroll;
using static RukuBookings.E2E.Support.BookingText;

namespace RukuBookings.E2E.Steps;

[Binding]
public sealed class BookingSteps(
    BookingActors actors,
    ServiceManagerPage service,
    AvailabilityManagerPage availability,
    ScheduleManagerPage schedule,
    NotificationsPage notifications,
    PlaywrightContext context)
{
    private const string Service = BookingData.Service;

    // ── Written by a person: shared set-up for the steps step 6 left pending ──

    private async Task LaunchService()
    {
        await actors.As("owner");
        await service.Open();
        await service.FillTitle(Service);
        await service.FillDescription($"{Service} offered for booking.");
        await service.ClickAddService();
        await notifications.ExpectMessage("Service Added/Updated Successfully!");
    }

    private async Task OpenWindow(DateTime from, DateTime to, params string[] times)
    {
        await actors.As("owner");
        await availability.Open();
        await availability.FillStartDate(Input(from));
        await availability.FillEndDate(Input(to));
        await availability.PickService(Service);
        foreach (var t in times) await availability.PickTimeslot(Slot(t));
        await availability.ClickAddAvailability();
    }

    private async Task PickDateAndService(DateTime date)
    {
        await schedule.FillContactName(actors.DisplayName(actors.Current));
        await schedule.FillChooseADate(Input(date));
        await Eventually(schedule.GetServiceOptions, o => o.Contains(Service), $"{Service} to be offered on {Input(date)}");
        await schedule.PickService(Service);
    }

    private async Task Book(string actor, DateTime date, string time)
    {
        await actors.As(actor);
        await schedule.Open();
        await PickDateAndService(date);
        await schedule.PickTimeslot(Slot(time));
        await schedule.FillNoteOptional(actors.Note(actor));
        await schedule.ClickAddSchedule();
        await notifications.ExpectMessage("Schedule Added Successfully!");
    }

    private Task<List<string>> CardsFor(string actor) =>
        Eventually(schedule.GetCardTexts, _ => true, "the booking list to load")
            .ContinueWith(t => t.Result.Where(c => c.Contains(actors.Note(actor))).ToList());

    private IPage Page => context.CurrentPage;


    // UC1: the owner has launched Website Audit and opened 10–20 Jan with 9 AM and 10 AM, and the customer has registered
    [Given(@"^the (owner|customer|guest) has launched Website Audit and opened 10–(\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) with (\d{1,2}(?::\d{2})? [AP]M) and (\d{1,2}(?::\d{2})? [AP]M), and the customer has registered$")]
    public async Task GivenActorHasLaunchedWebsiteAuditAndOpened10DateWithTimeAndTimeAndTheCustomerHasRegis(string actor, string date, string time, string time2)
    {
        // Written by a person. Step 6 left it pending: set-up that spans several people and screens.
        var to = Date(date);
        await LaunchService();
        await OpenWindow(DayOf(to, 10), to, time, time2);
        await notifications.ExpectMessage("Availability Added/Updated Successfully!");
        await actors.As("customer");
    }

    // UC1, UC2, UC3: the customer opens Schedule Manager | the owner opens Schedule Manager
    [When(@"^the (owner|customer|guest) opens Schedule Manager$")]
    public async Task WhenActorOpensScheduleManager(string actor)
    {
        await actors.As(actor);
        await schedule.Open();
    }

    // UC1: only dates from 10 to 20 Jan can be picked
    [Then(@"^only dates from 10 to (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) can be picked$")]
    public async Task ThenOnlyDatesFrom10ToDateCanBePicked(string date)
    {
        // Written by a person. Step 6 left it pending: no page-object method matches "only dates from 10 to {date} can be picked".
        // Not in the generated page objects: the extractor doesn't model the datepicker's calendar.
        var to = Date(date);
        await Page.GetByRole(AriaRole.Button, new() { Name = "Open calendar" }).ClickAsync();
        var period = Page.Locator(".mat-calendar-period-button");
        var target = to.ToString("MMM yyyy", System.Globalization.CultureInfo.GetCultureInfo("en-US")).ToUpperInvariant();
        for (var i = 0; i < 24 && !(await period.InnerTextAsync()).ToUpperInvariant().Contains(target); i++)
            await Page.GetByRole(AriaRole.Button, new() { Name = "Next month" }).ClickAsync();

        // The calendar re-renders after each month change, so read until the days settle on the expected set.
        var expected = Enumerable.Range(10, to.Day - 9).ToList();
        var cells = Page.Locator(".mat-calendar-body-cell:not(.mat-calendar-body-disabled) .mat-calendar-body-cell-content");
        var days = await Eventually(
            async () => (await cells.AllInnerTextsAsync()).Select(d => int.Parse(d.Trim())).ToList(),
            d => d.SequenceEqual(expected), $"pickable days {string.Join(", ", expected)} in {target}", 3000);

        await Page.Keyboard.PressAsync("Escape");
        await Assertions.Expect(Page.GetByRole(AriaRole.Dialog)).ToBeHiddenAsync();
        CollectionAssert.AreEqual(expected, days,
            $"Pickable days in {target}: expected [{string.Join(", ", expected)}], saw [{string.Join(", ", days)}]");
    }

    // UC1: the customer picks 15 Jan
    [When(@"^the (owner|customer|guest) picks (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))$")]
    public async Task WhenActorPicksDate(string actor, string date)
    {
        await actors.As(actor);
        await schedule.FillChooseADate(Input(Date(date)));
    }

    // UC1: only Website Audit is offered
    [Then(@"^only Website Audit is offered$")]
    public async Task ThenOnlyWebsiteAuditIsOffered()
    {
        await Eventually(schedule.GetServiceOptions, o => o.SequenceEqual(["Website Audit"]), "only Website Audit offered");
    }

    // UC1: the customer picks Website Audit
    [When(@"^the (owner|customer|guest) picks Website Audit$")]
    public async Task WhenActorPicksWebsiteAudit(string actor)
    {
        await actors.As(actor);
        await schedule.PickService("Website Audit");
    }

    // UC1: only 9 AM and 10 AM are offered
    [Then(@"^only (\d{1,2}(?::\d{2})? [AP]M) and (\d{1,2}(?::\d{2})? [AP]M) are offered$")]
    public async Task ThenOnlyTimeAndTimeAreOffered(string time, string time2)
    {
        await Eventually(schedule.GetTimeslotOptions, o => o.SequenceEqual([Slot(time), Slot(time2)]), "only {time} and {time2} offered");
    }

    // UC1: the customer enters their name, picks 9 AM, adds a note and clicks Add Schedule
    [When(@"^the (owner|customer|guest) enters their name, picks (\d{1,2}(?::\d{2})? [AP]M), adds a note and clicks Add Schedule$")]
    public async Task WhenActorEntersTheirNamePicksTimeAddsANoteAndClicksAddSchedule(string actor, string time)
    {
        await actors.As(actor);
        await schedule.FillContactName(actors.DisplayName(actor));
        await schedule.PickTimeslot(Slot(time));
        await schedule.FillNoteOptional(actors.Note(actor));
        await schedule.ClickAddSchedule();
    }

    // UC1: "Schedule Added Successfully!" is shown and the booking appears in their list
    [Then(@"^""([^""]*)"" is shown and the booking appears in their list$")]
    public async Task ThenMessageIsShownAndTheBookingAppearsInTheirList(string message)
    {
        await notifications.ExpectMessage(message);
        await Eventually(schedule.GetCardTexts, c => c.Any(x => x.Contains(actors.Note(actors.Current))), "the booking appears in their list");
    }

    // UC1: the booking is listed for 15 Jan at 9 AM
    [Then(@"^the booking is listed for (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) at (\d{1,2}(?::\d{2})? [AP]M)$")]
    public async Task ThenTheBookingIsListedForDateAtTime(string date, string time)
    {
        // Written by a person. Step 6 left it pending: no page-object method matches "the booking is listed for {date} at {time}".
        await Eventually(() => CardsFor("customer"),
            c => c.Count == 1 && c[0].Contains(Card(Date(date))) && c[0].Contains(SlotStart(time)),
            $"one booking on {Card(Date(date))} at {SlotStart(time)} in the owner's list");
    }

    // UC2, UC3: the customer has a 9 AM booking on 15 Jan for Website Audit
    [Given(@"^the (owner|customer|guest) has a (\d{1,2}(?::\d{2})? [AP]M) booking on (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) for Website Audit$")]
    public async Task GivenActorHasATimeBookingOnDateForWebsiteAudit(string actor, string time, string date)
    {
        // Written by a person. Step 6 left it pending: set-up that spans several people and screens.
        var day = Date(date);
        await LaunchService();
        await OpenWindow(day, day.AddDays(1), "9 AM", "10 AM");
        await notifications.ExpectMessage("Availability Added/Updated Successfully!");
        await Book(actor, day, time);
    }

    // UC2: the customer clicks Edit on the booking
    [When(@"^the (owner|customer|guest) clicks Edit on the booking$")]
    public async Task WhenActorClicksEditOnTheBooking(string actor)
    {
        await actors.As(actor);
        await schedule.EditCard(actors.Note(actor));
    }

    // UC2: the form loads it and the button reads Update Schedule
    [Then(@"^the form loads it and the button reads Update Schedule$")]
    public async Task ThenTheFormLoadsItAndTheButtonReadsUpdateSchedule()
    {
        // Written by a person. Step 6 left it pending: no page-object method matches "the form loads it", "the button reads Update Schedule".
        // The generated page objects expose actions, not state, so this reads the page directly.
        await Assertions.Expect(Page.GetByRole(AriaRole.Button, new() { Name = "Update Schedule", Exact = true })).ToBeVisibleAsync();
    }

    // UC2: the customer picks 10 AM instead of 9 AM and clicks Update Schedule
    [When(@"^the (owner|customer|guest) picks (\d{1,2}(?::\d{2})? [AP]M) instead of (\d{1,2}(?::\d{2})? [AP]M) and clicks Update Schedule$")]
    public async Task WhenActorPicksTimeInsteadOfTimeAndClicksUpdateSchedule(string actor, string time, string time2)
    {
        await actors.As(actor);
        await schedule.PickTimeslot(Slot(time2));   // slots toggle: deselect the old one
        await schedule.PickTimeslot(Slot(time));
        await schedule.ClickUpdateSchedule();
    }

    // UC2: "Schedule Updated Successfully!" is shown and the booking shows 10 AM
    [Then(@"^""([^""]*)"" is shown and the booking shows (\d{1,2}(?::\d{2})? [AP]M)$")]
    public async Task ThenMessageIsShownAndTheBookingShowsTime(string message, string time)
    {
        await notifications.ExpectMessage(message);
        await Eventually(schedule.GetCardTexts, c => c.Any(x => x.Contains(actors.Note(actors.Current)) && x.Contains(SlotStart(time))), "the booking shows {time}");
    }

    // UC2: exactly one booking is listed for 15 Jan, now at 10 AM
    [Then(@"^exactly one booking is listed for (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)), now at (\d{1,2}(?::\d{2})? [AP]M)$")]
    public async Task ThenExactlyOneBookingIsListedForDateNowAtTime(string date, string time)
    {
        // Written by a person. Step 6 left it pending: no page-object method matches "exactly one booking is listed for {date}", "now at {time}".
        await Eventually(() => CardsFor("customer"),
            c => c.Count == 1 && c[0].Contains(Card(Date(date))) && c[0].Contains(SlotStart(time)),
            $"exactly one booking on {Card(Date(date))} at {SlotStart(time)}");
    }

    // UC3: the customer clicks Delete on the booking and confirms
    [When(@"^the (owner|customer|guest) clicks Delete on the booking and confirms$")]
    public async Task WhenActorClicksDeleteOnTheBookingAndConfirms(string actor)
    {
        await actors.As(actor);
        await schedule.DeleteCard(actors.Note(actor));
        // DeleteCard accepts the confirmation dialog
    }

    // UC3: "Schedule deleted successfully!" is shown and the booking leaves their list
    [Then(@"^""([^""]*)"" is shown and the booking leaves their list$")]
    public async Task ThenMessageIsShownAndTheBookingLeavesTheirList(string message)
    {
        await notifications.ExpectMessage(message);
        await Eventually(schedule.GetCardTexts, c => !c.Any(x => x.Contains(actors.Note(actors.Current))), "the booking leaves their list");
    }

    // UC3: the booking is no longer listed
    [Then(@"^the booking is no longer listed$")]
    public async Task ThenTheBookingIsNoLongerListed()
    {
        // Written by a person. Step 6 left it pending: no page-object method matches "the booking is no longer listed".
        await Eventually(() => CardsFor("customer"), c => c.Count == 0, "the booking to be gone from the owner's list");
    }

    // UC3: the customer picks 15 Jan and Website Audit
    [When(@"^the (owner|customer|guest) picks (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) and Website Audit$")]
    public async Task WhenActorPicksDateAndWebsiteAudit(string actor, string date)
    {
        await actors.As(actor);
        await schedule.FillChooseADate(Input(Date(date)));
        await schedule.PickService("Website Audit");
    }

    // UC3: 9 AM is offered again
    [Then(@"^(\d{1,2}(?::\d{2})? [AP]M) is offered again$")]
    public async Task ThenTimeIsOfferedAgain(string time)
    {
        await Eventually(schedule.GetTimeslotOptions, o => o.Contains(Slot(time)), "the slot to be offered again");
    }

    // UC4: Alice and Bob have registered, and the owner has opened 15 Jan for Website Audit with 9 AM and 10 AM
    [Given(@"^Alice and Bob have registered, and the owner has opened (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) for Website Audit with (\d{1,2}(?::\d{2})? [AP]M) and (\d{1,2}(?::\d{2})? [AP]M)$")]
    public async Task GivenAliceAndBobHaveRegisteredAndTheOwnerHasOpenedDateForWebsiteAuditWithTimeAndTime(string date, string time, string time2)
    {
        // Written by a person. Step 6 left it pending: set-up that spans several people and screens.
        var day = Date(date);
        await LaunchService();
        await OpenWindow(day, day.AddDays(1), time, time2);
        await notifications.ExpectMessage("Availability Added/Updated Successfully!");
        await actors.As("alice");
        await actors.As("bob");
    }

    // UC4: Alice books 9 AM on 15 Jan for Website Audit
    [When(@"^Alice books (\d{1,2}(?::\d{2})? [AP]M) on (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) for Website Audit$")]
    public async Task WhenAliceBooksTimeOnDateForWebsiteAudit(string time, string date)
    {
        // Written by a person. Step 6 left it pending: no page-object method matches "books {time} on {date} for Website Audit".
        await actors.As("alice");
        await schedule.Open();
        await PickDateAndService(Date(date));
        await schedule.PickTimeslot(Slot(time));
        await schedule.FillNoteOptional(actors.Note("alice"));
        await schedule.ClickAddSchedule();
    }

    // UC4, UC5: "Schedule Added Successfully!" is shown | "Availability Dates collide with existing availability." is shown
    [Then(@"^""([^""]*)"" is shown$")]
    public async Task ThenMessageIsShown(string message)
    {
        await notifications.ExpectMessage(message);
    }

    // UC4: Bob opens Schedule Manager
    [When(@"^Bob opens Schedule Manager$")]
    public async Task WhenBobOpensScheduleManager()
    {
        await actors.As("bob");
        await schedule.Open();
    }

    // UC4: Alice's booking is not in his list
    [Then(@"^Alice's booking is not in his list$")]
    public async Task ThenAliceSBookingIsNotInHisList()
    {
        // Written by a person. Step 6 left it pending: no page-object method matches "Alice's booking is not in his list".
        await Page.WaitForLoadStateAsync(LoadState.NetworkIdle);
        var cards = await CardsFor("alice");
        Assert.IsEmpty(cards, "Bob can see Alice's booking");
    }

    // UC4: Bob picks 15 Jan and Website Audit
    [When(@"^Bob picks (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) and Website Audit$")]
    public async Task WhenBobPicksDateAndWebsiteAudit(string date)
    {
        await actors.As("bob");
        await schedule.FillChooseADate(Input(Date(date)));
        await schedule.PickService("Website Audit");
    }

    // UC4: only 10 AM is offered
    [Then(@"^only (\d{1,2}(?::\d{2})? [AP]M) is offered$")]
    public async Task ThenOnlyTimeIsOffered(string time)
    {
        await Eventually(schedule.GetTimeslotOptions, o => o.SequenceEqual([Slot(time)]), "only {time} offered");
    }

    // UC5: the owner has a Website Audit window from 10 to 20 Jan
    [Given(@"^the (owner|customer|guest) has a Website Audit window from 10 to (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))$")]
    public async Task GivenActorHasAWebsiteAuditWindowFrom10ToDate(string actor, string date)
    {
        // Written by a person. Step 6 left it pending: set-up that spans several people and screens.
        var to = Date(date);
        await LaunchService();
        await OpenWindow(DayOf(to, 10), to, "9 AM");
        await notifications.ExpectMessage("Availability Added/Updated Successfully!");
    }

    // UC5: the owner adds a Website Audit window from 18 to 25 Jan
    [When(@"^the (owner|customer|guest) adds a Website Audit window from 18 to (\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))$")]
    public async Task WhenActorAddsAWebsiteAuditWindowFrom18ToDate(string actor, string date)
    {
        // Written by a person. Step 6 left it pending: no page-object method matches "adds a Website Audit window from 18 to {date}".
        var to = Date(date);
        await OpenWindow(DayOf(to, 18), to, "9 AM");
    }

    // UC5: the owner checks the availability list
    [When(@"^the (owner|customer|guest) checks the availability list$")]
    public async Task WhenActorChecksTheAvailabilityList(string actor)
    {
        await actors.As(actor);
        await availability.Open();
    }

    // UC5: only the 10–20 Jan window is listed
    [Then(@"^only the 10–(\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)) window is listed$")]
    public async Task ThenOnlyThe10DateWindowIsListed(string date)
    {
        // Written by a person. Step 6 left it pending: no page-object method matches "only the 10–{date} window is listed".
        await Eventually(availability.GetCardTexts, c => c.Count(x => x.Contains(Service)) == 1, $"one {Service} window");
    }
}
