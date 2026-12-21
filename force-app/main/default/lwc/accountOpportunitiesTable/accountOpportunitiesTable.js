import { LightningElement, api, wire } from 'lwc';
import { getObjectInfo } from 'lightning/uiObjectInfoApi';
import getOpportunities from '@salesforce/apex/AccountOpportunitiesController.getOpportunities';
import OPPORTUNITY_OBJECT from '@salesforce/schema/Opportunity';
import AMOUNT_FIELD from '@salesforce/schema/Opportunity.Amount';

const AMOUNT_COLUMN = {
    label: 'Amount',
    fieldName: AMOUNT_FIELD.fieldApiName,
    type: 'currency'
};
const COLUMNS = [
    {
        label: 'Name',
        fieldName: 'opportunityUrl',
        type: 'url',
        typeAttributes: {
            label: { fieldName: 'Name' },
            target: '_self'
        }
    },
    { label: 'Stage', fieldName: 'StageName', type: 'text' },
    AMOUNT_COLUMN,
    { label: 'Close Date', fieldName: 'CloseDate', type: 'date-local' },
    { label: 'Type', fieldName: 'Type', type: 'text' }
];
const COLUMNS_WITHOUT_AMOUNT = COLUMNS.filter((column) => column !== AMOUNT_COLUMN);

export default class AccountOpportunitiesTable extends LightningElement {
    @api recordId;

    @wire(getObjectInfo, { objectApiName: OPPORTUNITY_OBJECT })
    opportunityInfo;

    opportunities = [];
    error;
    isLoading = true;

    get columns() {
        return this.opportunityInfo?.data?.fields?.[AMOUNT_FIELD.fieldApiName]
            ? COLUMNS
            : COLUMNS_WITHOUT_AMOUNT;
    }

    @wire(getOpportunities, { accountId: '$recordId' })
    wiredOpportunities({ data, error }) {
        this.isLoading = false;

        if (data) {
            this.opportunities = data.map(({ Id, Name, StageName, Amount, CloseDate, Type }) => ({
                Id,
                Name,
                StageName,
                Amount,
                CloseDate,
                Type,
                opportunityUrl: `/lightning/r/Opportunity/${Id}/view`
            }));
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.opportunities = [];
        }
    }

    get hasOpportunities() {
        return this.opportunities && this.opportunities.length > 0;
    }

    get errorMessage() {
        if (!this.error) {
            return undefined;
        }

        if (Array.isArray(this.error.body)) {
            return this.error.body.map((item) => item.message).join(', ');
        }

        return this.error.body?.message || this.error.message || 'Unknown error';
    }
}
