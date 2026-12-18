// Generated with the page objects: every screen, built on the page of whoever is acting.
import { Page } from '@playwright/test';
import { LoginPage } from './login.page';
import { ServiceManagerPage } from './service-manager.page';
import { AvailabilityManagerPage } from './availability-manager.page';
import { ScheduleManagerPage } from './schedule-manager.page';
import { NotificationsPage } from './notifications.page';

export function pagesOn(page: Page) {
  return {
    login: new LoginPage(page),
    service: new ServiceManagerPage(page),
    availability: new AvailabilityManagerPage(page),
    schedule: new ScheduleManagerPage(page),
    notifications: new NotificationsPage(page),
  };
}

export type Pages = ReturnType<typeof pagesOn>;
