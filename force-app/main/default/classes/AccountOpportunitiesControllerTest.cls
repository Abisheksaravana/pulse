@IsTest
private class AccountOpportunitiesControllerTest {
    @IsTest
    static void getOpportunities_returnsEmpty_whenAccountIdNull() {
        Test.startTest();
        List<Opportunity> results = AccountOpportunitiesController.getOpportunities(null);
        Test.stopTest();

        System.assertEquals(0, results.size(), 'Null accountId should return no opportunities');
    }

    @IsTest
    static void getOpportunities_returnsRows_forAccount() {
        Account account = new Account(Name = 'Test Account');
        insert account;

        Opportunity opportunity = new Opportunity(
            Name = 'Test Opp',
            AccountId = account.Id,
            StageName = 'Prospecting',
            CloseDate = Date.today().addDays(30),
            Amount = 1000,
            Type = 'New Customer'
        );
        insert opportunity;

        Test.startTest();
        List<Opportunity> results = AccountOpportunitiesController.getOpportunities(account.Id);
        Test.stopTest();

        System.assertEquals(1, results.size(), 'Should return the account opportunity');
        System.assertEquals(opportunity.Id, results[0].Id);
        System.assertEquals('Test Opp', results[0].Name);
        System.assertEquals('Prospecting', results[0].StageName);
        System.assertEquals(1000, results[0].Amount);
        System.assertEquals('New Customer', results[0].Type);
    }
}
