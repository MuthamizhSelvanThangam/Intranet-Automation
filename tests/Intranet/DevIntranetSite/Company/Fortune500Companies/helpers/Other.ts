import { Page, Locator, expect } from "@playwright/test";



export class ThisPageLocators {


    readonly excelExportBtn: Locator;
    readonly knownCompanyDetailsViewBtn: Locator;
    readonly mappedCompanyID: Locator;
    readonly mappedCompanyName: Locator;
    readonly KnownCompanyDetailsDialogOkeyBtn: Locator;
    readonly KnownCompanyDetailsDialogCloseBtn: Locator;
    readonly KnownCompanyDetailsRefreshBtn: Locator;
    readonly mappingKCwithFortune500CompaniesDialogAddBtn: Locator;
    readonly mappingKCwithFortune500CompaniesDialogResetBtn: Locator;
    readonly ExistingKnownCompany: Locator;
    readonly removeExistingKnomnCompany: Locator;
    readonly KCnameFieldRemove: Locator;
    readonly removeKCfromFortune500CompaniesDialogUpdateBtn: Locator;
    readonly removeKCfromFortune500CompaniesDialogResetBtn: Locator;
    readonly KCNameField: Locator;
    readonly kcNamecommentbox: Locator;
    readonly GlobalTab: Locator;
    readonly UnitedStateTab: Locator;
    readonly removeBtn: Locator;
    readonly addBtn: Locator;

    constructor(public page: Page) {


        this.excelExportBtn = page.locator('//*[@id="gridcollection_excelexport"]/span[2]').nth(0) // Excel button button 

        // Tab
        this.GlobalTab = page.locator('.tab-button active').nth(0);
        this.UnitedStateTab = page.locator('.tab-button active').nth(0);


        //  known Company Details view 
        this.knownCompanyDetailsViewBtn = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[4]') // use like page.locator('.knownCompanyDetails').nth(0) for view the first column company detail
        this.mappedCompanyID = page.locator('//*[@id="fortunecompany"]/table/tbody/tr/th[1]/a') // ('//*[@id="fortunecompany"]/table/tbody/tr/th[1]/a').nth(0) for 1st company this used to know the company Id and company link
        this.mappedCompanyName = page.locator('//*[@id="fortunecompany"]/table/tbody/tr[2]/th[2]/a') // ('//*[@id="fortunecompany"]/table/tbody/tr[2]/th[2]/a').nth(0) for 1st company this used to know the company Name and company link                           
        this.KnownCompanyDetailsDialogOkeyBtn = page.getByRole('button', { name: 'Okay' }).nth(0) // used to close the Know comapny details dialog box 
        this.KnownCompanyDetailsDialogCloseBtn = page.locator('.e-icon-dlg-close').nth(0) // used to close the the Know comapny details dialog box 
        this.KnownCompanyDetailsRefreshBtn = page.locator('.clear-filter').nth(1) // this used to refresh the selected known company details

        // Remove
        this.removeBtn = page.locator('.remove-action')
        this.ExistingKnownCompany = page.locator('//*[@id="removeKC-right-div"]/div/div/span[1]/span') // to known existing company Name, use nth(0) to known the 1st company
        this.removeExistingKnomnCompany = page.locator('//*[@id="removeKC-right-div"]/div/div/span[1]/span/span[2]') // to remove the existing company Name, use nth(0) to remove the 1st company
        this.KCnameFieldRemove = page.locator('#removeKC-right-div') // this field to list the already mapped company
        this.removeKCfromFortune500CompaniesDialogUpdateBtn = page.locator('//*[@id="remove-dialog"]/div[4]/button[1]').nth(0) // used  update all remove kc from the  kc Name comment box
        this.removeKCfromFortune500CompaniesDialogResetBtn = page.locator('//*[@id="remove-dialog"]/div[4]/button[2]').nth(0) // used remove all selected kc from the  kc Name comment box
        this.KnownCompanyDetailsDialogCloseBtn = page.locator('.e-icon-dlg-close').nth(2) // used to close the the mapping KC with Fortune 500 Companies  dialog box 
        this.KnownCompanyDetailsRefreshBtn = page.locator('.clear-filter').nth(2) // this used to refresh the selected mapping KC with Fortune 500 Companies
       
        // Add
        this.addBtn = page.locator('.add-action')
        this.KCNameField = page.locator('#kc-name-autocomplete').nth(0) // search and select the KC company
        this.kcNamecommentbox = page.locator('#kcName-comment-box').nth(0) // all selected kc listed in this box like  testKC1,testKC2,....
        this.mappingKCwithFortune500CompaniesDialogAddBtn = page.locator('//*[@id="add-dialog"]/div[4]/button[1]').nth(0) // used to close the Know comapny details dialog box 
        this.mappingKCwithFortune500CompaniesDialogResetBtn = page.locator('//*[@id="add-dialog"]/div[4]/button[2]').nth(0) // used remove all selected kc from the  kc Name comment box
        this.KnownCompanyDetailsDialogCloseBtn = page.locator('.e-icon-dlg-close').nth(2) // used to close the the mapping KC with Fortune 500 Companies  dialog box 
        this.KnownCompanyDetailsRefreshBtn = page.locator('.clear-filter').nth(2) // this used to refresh the selected mapping KC with Fortune 500 Companies



    }



}




