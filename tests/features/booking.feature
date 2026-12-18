# Generated from UseCaseFlow_Booking.md. Change the use-case flow and regenerate; don't edit by hand.
@booking
Feature: Booking

How an owner and their customers use Ruku Bookings end to end: who does what, what the system must do at each step, and where the documents and the shipped code disagree.
Actors: Owner, Customer, Guest

@UC1 @smoke
Scenario: UC1: Customer books a service the owner published
	Given the owner has launched Website Audit and opened 10–20 Jan with 9 AM and 10 AM, and the customer has registered
	When the customer opens Schedule Manager
	Then only dates from 10 to 20 Jan can be picked
	When the customer picks 15 Jan
	Then only Website Audit is offered
	When the customer picks Website Audit
	Then only 9 AM and 10 AM are offered
	When the customer enters their name, picks 9 AM, adds a note and clicks Add Schedule
	Then "Schedule Added Successfully!" is shown and the booking appears in their list
	When the owner opens Schedule Manager
	Then the booking is listed for 15 Jan at 9 AM

@UC2 @regression
Scenario: UC2: Customer reschedules
	Given the customer has a 9 AM booking on 15 Jan for Website Audit
	When the customer clicks Edit on the booking
	Then the form loads it and the button reads Update Schedule
	When the customer picks 10 AM instead of 9 AM and clicks Update Schedule
	Then "Schedule Updated Successfully!" is shown and the booking shows 10 AM
	When the owner opens Schedule Manager
	Then exactly one booking is listed for 15 Jan, now at 10 AM

@UC3 @regression
Scenario: UC3: Customer cancels and the slot reopens
	Given the customer has a 9 AM booking on 15 Jan for Website Audit
	When the customer clicks Delete on the booking and confirms
	Then "Schedule deleted successfully!" is shown and the booking leaves their list
	When the owner opens Schedule Manager
	Then the booking is no longer listed
	When the customer picks 15 Jan and Website Audit
	Then 9 AM is offered again

@UC4 @regression
Scenario: UC4: Two customers want the same slot
	Given Alice and Bob have registered, and the owner has opened 15 Jan for Website Audit with 9 AM and 10 AM
	When Alice books 9 AM on 15 Jan for Website Audit
	Then "Schedule Added Successfully!" is shown
	When Bob opens Schedule Manager
	Then Alice's booking is not in his list
	When Bob picks 15 Jan and Website Audit
	Then only 10 AM is offered

@UC5 @regression
Scenario: UC5: Owner opens an overlapping availability window
	Given the owner has a Website Audit window from 10 to 20 Jan
	When the owner adds a Website Audit window from 18 to 25 Jan
	Then "Availability Dates collide with existing availability." is shown
	When the owner checks the availability list
	Then only the 10–20 Jan window is listed
