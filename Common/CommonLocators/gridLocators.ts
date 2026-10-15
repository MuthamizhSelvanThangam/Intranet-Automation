import { Page, Locator } from '@playwright/test';

export class GridLocators {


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
    readonly rowCells13: Locator; // all the rowcells for the column 12
    readonly rowCells14: Locator; // all the rowcells for the column 12
    readonly rowCells15: Locator; // all the rowcells for the column 12
    readonly rowCells16: Locator; // all the rowcells for the column 12
    readonly rowCells17: Locator; // all the rowcells for the column 12
    readonly rowCells18: Locator; // all the rowcells for the column 12
    readonly rowCells19: Locator; // all the rowcells for the column 12
    readonly rowCells20: Locator; // all the rowcells for the column 12
    readonly rowCells21: Locator; // all the rowcells for the column 12
    readonly rowCells22: Locator; // all the rowcells for the column 12
    readonly rowCells23: Locator; // all the rowcells for the column 12
    readonly rowCells24: Locator; // all the rowcells for the column 12
    readonly rowCells25: Locator; // all the rowcells for the column 12
    readonly rowCells26: Locator; // all the rowcells for the column 12
    readonly rowCells27: Locator; // all the rowcells for the column 12
    readonly rowCells28: Locator; // all the rowcells for the column 12
    readonly rowCells29: Locator; // all the rowcells for the column 12
    readonly rowCells30: Locator; // all the rowcells for the column 12
    readonly rowCells31: Locator; // all the rowcells for the column 12
    readonly rowCells32: Locator; // all the rowcells for the column 12
    readonly rowCells33: Locator; // all the rowcells for the column 12
    readonly rowCells34: Locator; // all the rowcells for the column 12
    readonly rowCells35: Locator; // all the rowcells for the column 12
    readonly rowCells36: Locator; // all the rowcells for the column 12
    readonly rowCells37: Locator; // all the rowcells for the column 12
    readonly rowCells38: Locator; // all the rowcells for the column 12
    readonly rowCells39: Locator; // all the rowcells for the column 12
    readonly rowCells40: Locator; // all the rowcells for the column 12
    readonly columnCells: Locator;  // all the columnCells for the row 1 
    readonly isNoRecord: Locator;


    constructor(public page: Page) {
        this.columnHeader = page.locator('#gridcollection th'),
            this.columnCells = page.locator('#gridcollection tbody tr'),
            this.rowCells40 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[40]'),
            this.rowCells39 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[39]'),
            this.rowCells38 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[38]'),
            this.rowCells37 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[37]'),
            this.rowCells36 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[36]'),
            this.rowCells35 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[35]'),
            this.rowCells34 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[34]'),
            this.rowCells33 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[33]'),
            this.rowCells32 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[32]'),
            this.rowCells31 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[31]'),
            this.rowCells30 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[30]'),
            this.rowCells29 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[29]'),
            this.rowCells28 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[28]'),
            this.rowCells27 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[27]'),
            this.rowCells26 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[26]'),
            this.rowCells25 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[25]'),
            this.rowCells24 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[24]'),
            this.rowCells23 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[23]'),
            this.rowCells22 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[22]'),
            this.rowCells21 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[21]'),
            this.rowCells20 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[20]'),
            this.rowCells19 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[19]'),
            this.rowCells18 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[18]'),
            this.rowCells17 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[17]'),
            this.rowCells16 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[16]'),
            this.rowCells15 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[15]'),
            this.rowCells14 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[14]'),
            this.rowCells13 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[13]'),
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
            this.rowCells1 = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]'),
            this.isNoRecord = page.locator('.e-emptyrow').nth(0)
    }









}