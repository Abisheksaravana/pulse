import { createElement } from 'lwc';
import AccountOpportunitiesTable from 'c/accountOpportunitiesTable';
import getOpportunities from '@salesforce/apex/AccountOpportunitiesController.getOpportunities';
import { afterEach, expect, jest, test } from '@jest/globals';

jest.mock(
    '@salesforce/apex/AccountOpportunitiesController.getOpportunities',
    () => {
        const { createApexTestWireAdapter } = require('@salesforce/sfdx-lwc-jest');
        return { __esModule: true, default: createApexTestWireAdapter() };
    },
    { virtual: true }
);

afterEach(() => {
    while (document.body.firstChild) {
        document.body.removeChild(document.body.firstChild);
    }
});

test('omits Amount from the Opportunity table even when Apex returns it', async () => {
    const element = createElement('c-account-opportunities-table', {
        is: AccountOpportunitiesTable
    });
    const opportunity = {
        Id: 'opp-test',
        Name: 'Renewal',
        StageName: 'Prospecting',
        Amount: 1000,
        CloseDate: '2027-01-01',
        Type: 'Existing Business'
    };
    element.recordId = 'account-test';
    document.body.appendChild(element);
    await Promise.resolve();
    expect(getOpportunities.getLastConfig()).toEqual({ accountId: element.recordId });
    getOpportunities.emit([opportunity]);
    await Promise.resolve();

    const table = element.shadowRoot.querySelector('lightning-datatable');
    expect(table.columns.map(({ fieldName }) => fieldName)).toEqual([
        'opportunityUrl',
        'StageName',
        'CloseDate',
        'Type'
    ]);
    expect(table.data).toEqual([
        {
            Id: opportunity.Id,
            Name: opportunity.Name,
            StageName: opportunity.StageName,
            CloseDate: opportunity.CloseDate,
            Type: opportunity.Type,
            opportunityUrl: `/lightning/r/Opportunity/${opportunity.Id}/view`
        }
    ]);
});
