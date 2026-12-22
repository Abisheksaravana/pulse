import { createElement } from "lwc";
import AccountOpportunitiesTable from "c/accountOpportunitiesTable";
import getOpportunities from "@salesforce/apex/AccountOpportunitiesController.getOpportunities";

jest.mock(
  "@salesforce/apex/AccountOpportunitiesController.getOpportunities",
  () => {
    const { createApexTestWireAdapter } = require("@salesforce/sfdx-lwc-jest");
    return { default: createApexTestWireAdapter(jest.fn()) };
  },
  { virtual: true }
);

function renderTable() {
  const element = createElement("c-account-opportunities-table", {
    is: AccountOpportunitiesTable
  });
  element.recordId = "001000000000001AAA";
  document.body.appendChild(element);
  return element;
}

describe("account opportunity columns", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  it("does not expose Amount in the table columns or row data", async () => {
    const element = renderTable();
    getOpportunities.emit([
      {
        Id: "006000000000001AAA",
        Name: "Renewal",
        StageName: "Negotiation",
        Amount: 1234.56,
        CloseDate: "2027-03-07",
        Type: "New Business"
      }
    ]);
    await Promise.resolve();

    const table = element.shadowRoot.querySelector("lightning-datatable");
    expect(table.columns.map(({ label }) => label)).toEqual([
      "Name",
      "Stage",
      "Close Date",
      "Type"
    ]);
    expect(table.data[0]).toEqual({
      Id: "006000000000001AAA",
      Name: "Renewal",
      StageName: "Negotiation",
      CloseDate: "2027-03-07",
      Type: "New Business",
      opportunityUrl: "/lightning/r/Opportunity/006000000000001AAA/view"
    });
    expect(table.data[0]).not.toHaveProperty("Amount");
  });
});
