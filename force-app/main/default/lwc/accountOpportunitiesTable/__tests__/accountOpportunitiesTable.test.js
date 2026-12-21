import { createElement } from 'lwc';
import AccountOpportunitiesTable from 'c/accountOpportunitiesTable';
import getOpportunities from '@salesforce/apex/AccountOpportunitiesController.getOpportunities';
import { getObjectInfo } from 'lightning/uiObjectInfoApi';

jest.mock(
    '@salesforce/apex/AccountOpportunitiesController.getOpportunities',
    () => {
        const { createApexTestWireAdapter } = require('@salesforce/sfdx-lwc-jest');
        return { default: createApexTestWireAdapter(jest.fn()) };
    },
    { virtual: true }
);

const opportunities = [
    { Id: '006000000000001AAA', Name: 'Renewal', Amount: 1234.56 },
    { Id: '006000000000002AAA', Name: 'Trial', Amount: 0 },
    { Id: '006000000000003AAA', Name: 'New sale', Amount: null }
];

function renderTable() {
    const element = createElement('c-account-opportunities-table', {
        is: AccountOpportunitiesTable
    });
    element.recordId = '001000000000001AAA';
    document.body.appendChild(element);
    return element;
}

describe('account opportunity amounts', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('shows the currency column and preserves zero and blank values when Amount is readable', async () => {
        const element = renderTable();
        getOpportunities.emit(opportunities);
        await Promise.resolve();

        const table = element.shadowRoot.querySelector('lightning-datatable');
        expect(table.columns.map(({ label }) => label)).toEqual(['Name', 'Stage', 'Close Date', 'Type']);

        getObjectInfo.emit({ fields: { Amount: {} } });
        await Promise.resolve();

        expect(table.columns).toContainEqual({
            label: 'Amount',
            fieldName: 'Amount',
            type: 'currency'
        });
        expect(table.data.map(({ Amount }) => Amount)).toEqual([1234.56, 0, null]);
        expect(table.data[0].opportunityUrl).toBe('/lightning/r/Opportunity/006000000000001AAA/view');
    });

    it('keeps the existing table when UI API omits Amount', async () => {
        const element = renderTable();
        getObjectInfo.emit({ fields: { Name: {} } });
        getOpportunities.emit(opportunities);
        await Promise.resolve();

        const table = element.shadowRoot.querySelector('lightning-datatable');
        expect(table.columns.map(({ label }) => label)).toEqual(['Name', 'Stage', 'Close Date', 'Type']);
        expect(table.data).toHaveLength(3);
    });
});
