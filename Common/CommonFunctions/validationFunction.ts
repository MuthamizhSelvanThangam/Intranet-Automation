import { expect, Page } from '@playwright/test';

/* Email Validation */
export async function validateInvalidEmailField(
  page: Page,
  field: string,
  validationMessage: string,
  submitButton: string
) {
  const invalidEmails = [
    'test',
    'test@',
    '@gmail.com',
    'test.com',
    'test@com',
    'test@.com',
    'test@@gmail.com'
  ];

  for (const email of invalidEmails) {
    await page.locator(field).clear();
    await page.locator(field).fill(email);
    await page.locator(submitButton).click();
    await expect(page.locator(validationMessage)).toBeVisible();
  }
}

/* Count Validation */
export async function validateInvalidCountField(
  page: Page,
  field: string,
  validationMessage: string,
  submitButton: string
) {
  const invalidCounts = [
    '.',
    '.E',
    'E',
    'abc',
    '@',
    '#',
    '1.2.3',
    '--1'
  ];

  for (const value of invalidCounts) {
    await page.locator(field).clear();
    await page.locator(field).fill(value);
    await page.locator(submitButton).click();
    await expect(page.locator(validationMessage)).toBeVisible();
  }
}

/* Price Validation */
export async function validateInvalidPriceField(
  page: Page,
  field: string,
  validationMessage: string,
  submitButton: string
) {
  const invalidPrices = [
    'abc',
    '@@',
    '.',
    '.E',
    '12..34',
    '$100',
    '--100'
  ];

  for (const price of invalidPrices) {
    await page.locator(field).clear();
    await page.locator(field).fill(price);
    await page.locator(submitButton).click();
    await expect(page.locator(validationMessage)).toBeVisible();
  }
}

/* URL Validation */
export async function validateInvalidUrlField(
  page: Page,
  field: string,
  validationMessage: string,
  submitButton: string
) {
  const invalidUrls = [
    'Invalid URL',
    'test',
    'www.google',
    'http//google.com',
    'https//google.com',
    'google com'
  ];

  for (const url of invalidUrls) {
    await page.locator(field).clear();
    await page.locator(field).fill(url);
    await page.locator(submitButton).click();
    await expect(page.locator(validationMessage)).toBeVisible();
  }
}

/* Domain Validation */
export async function validateInvalidDomainField(
  page: Page,
  field: string,
  validationMessage: string,
  submitButton: string
) {
  const invalidDomains = [
    'domain',
    '.com',
    'domain.',
    'domain@com',
    'domain..com',
    'http://domain.com'
  ];

  for (const domain of invalidDomains) {
    await page.locator(field).clear();
    await page.locator(field).fill(domain);
    await page.locator(submitButton).click();
    await expect(page.locator(validationMessage)).toBeVisible();
  }
}



export async function validateMandatoryField(
  page: Page,
  fieldLocator: string,
  validationMessageLocator: string,
  submitButtonLocator: string
) {
  // Empty value
  await page.locator(fieldLocator).clear();

  await page.locator(submitButtonLocator).click();

  await expect(
    page.locator(validationMessageLocator)
  ).toBeVisible();

  console.log('Mandatory validation verified for empty value');
}