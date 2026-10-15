import { Page, Locator, expect } from "@playwright/test";
import { defaultBrowser } from "../helpers/GlobalSetup";

export default class Pagination {


    readonly IsNextPageDisabled: Locator;  // Locator to verify that the Next page get disable
    readonly NextPageBtn:Locator;   // Locator for Next page top pagination  
    readonly PreviousPageBtn: Locator; // Locator for Previous page top pagination
    readonly LastPageBtn: Locator;  // Locator for Last page Top pagination
    readonly FirstPageBtn: Locator;  // Locator for First page bottom pagination
    readonly IsLastPageDisabled: Locator; // Locator for Last page bottom pagination
    readonly goToPreviousPageBtn: Locator; // Locator for Previous page bottom pagination
    readonly goToNextPageBtn: Locator; // Locator for Next page bottom pagination
    readonly IsPreviousPageDisabled: Locator; // Locator to verify that the Previous page get disable
    readonly IsFirstPageDisabled: Locator;  // Locator to verify that the First page get disable
    readonly startFrom: Locator; // Locator Known the start from count 
    readonly endAt: Locator;  // Locator Known the end count 
    readonly totalNoOfItem: Locator;  // Locator to known the total no. of Items 
    readonly currentPage: Locator; // Locator to known the current page 
    readonly totalNoOfPages: Locator; //Locator to known the total no. of pages 


    constructor(public page: Page) {

        this.IsNextPageDisabled = page.locator('.e-pagercontainer').locator('.e-nextpagedisabled').nth(0),
        this.IsPreviousPageDisabled = page.locator('.e-pagercontainer').locator('.e-prevpagedisabled').nth(0),
        this.IsLastPageDisabled = page.locator('.e-pagercontainer').locator('.e-lastpagedisabled').nth(0),
        this.IsFirstPageDisabled = page.locator('.e-pagercontainer').locator('.e-firstpagedisabled').nth(0),
      

        this.NextPageBtn = page.locator('//*[@id="nextPage"]').nth(0),
        this.PreviousPageBtn = page.locator('//*[@id="previousPage"]').nth(0),
        this.goToNextPageBtn = page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[6]').nth(0),
        this.goToPreviousPageBtn = page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[2]').nth(0),
        this.LastPageBtn = page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[7]').nth(0),
        this.FirstPageBtn = page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[1]').nth(0),


        this.startFrom = page.locator('#record-start').nth(0),
        this.endAt = page.locator('#record-end').nth(0),
        this.totalNoOfItem = page.locator('#record-total').nth(0),
        this.currentPage = page.locator('.e-currentitem').nth(0),
        this.totalNoOfPages = page.locator('#record-total').nth(0)
    }




}
