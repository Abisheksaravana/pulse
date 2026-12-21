import { LightningElement, api, wire } from 'lwc';
import getOpportunities from '@salesforce/apex/AccountOpportunitiesController.getOpportunities';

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
    { label: 'Close Date', fieldName: 'CloseDate', type: 'date-local' },
    { label: 'Type', fieldName: 'Type', type: 'text' }
];

export default class AccountOpportunitiesTable extends LightningElement {
    @api recordId;

    columns = COLUMNS;
    opportunities = [];
    error;
    isLoading = true;

    @wire(getOpportunities, { accountId: '$recordId' })
    wiredOpportunities({ data, error }) {
        this.isLoading = false;

        if (data) {
            this.opportunities = data.map(
                ({ Id, Name, StageName, CloseDate, Type }) => ({
                    Id,
                    Name,
                    StageName,
                    CloseDate,
                    Type,
                    opportunityUrl: `/lightning/r/Opportunity/${Id}/view`
                })
            );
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
