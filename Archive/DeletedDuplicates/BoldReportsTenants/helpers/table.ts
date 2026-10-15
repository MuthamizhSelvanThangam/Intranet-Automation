import { Page, Locator } from "@playwright/test";

export default class tableGrid {

    readonly columnHeader: Locator; // All column header
    readonly rowCells1: Locator; // all the rowcells for the column 1
    readonly rowCells2: Locator; // all the rowcells for the column 2
    readonly rowCells3: Locator; // all the rowcells for the column 3
    readonly rowCells4: Locator; // all the rowcells for the column 4
    readonly rowCells5: Locator; // all the rowcells for the column 5
    readonly rowCells6: Locator; // all the rowcells for the column 6
    readonly rowCells7: Locator; // all the rowcells for the column 7
    readonly rowCells8: Locator; // all the rowcells for the column 8
    readonly rowCells9: Locator; // all the rowcells for the column 9
    readonly rowCells10: Locator; // all the rowcells for the column 10
    readonly rowCells11: Locator; // all the rowcells for the column 11
    readonly rowCells12: Locator; // all the rowcells for the column 12
    readonly columnCells: Locator;  // all the columnCells for the row 1 
    

    constructor(public page: Page) {
        this.columnHeader = page.locator('//*[@id="gridcollection"]/div[3]/div/table/thead/tr/th'), 
        this.columnCells = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr[1]/td'), 
        this.rowCells12 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[12]'),
        this.rowCells11 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[11]'),
        this.rowCells10 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[10]'),
        this.rowCells9 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[9]'),
        this.rowCells8 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[8]'),
        this.rowCells7 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[7]'),
        this.rowCells6 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[6]'),
        this.rowCells5 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[5]'),
        this.rowCells4 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[4]'),
        this.rowCells3 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[3]'),
        this.rowCells2 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[2]'),
        this.rowCells1 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]')
    }



  





}